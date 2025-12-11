import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUrlDto } from './dto/create-url.dto';
import { UpdateUrlDto } from './dto/update-url.dto';
import fs from "fs"
import path from 'path'
import { createHash } from 'crypto';
 interface UrlRecord {
  shortCode: string;
  originalUrl: string;
  createdAt: Date
};

const data = path.resolve(__dirname, 'url.json');
@Injectable()
export class UrlService {

  
baseURL:string = "http://localhost:3000"
///////////////////////////////////////////////////////
 

  readAll(): UrlRecord[] {
  try {
    return JSON.parse(fs.readFileSync(data).toString());
  } catch (err: any) {
    return [];
  }
}

 writeAll(records: UrlRecord[]): void {
  fs.writeFileSync(data, JSON.stringify(records));
}

generateShortCode(originalUrl: string): string {
    const hash = createHash('md5').update(originalUrl).digest('hex');
    return hash.slice(0, 6);
  }

////////////////////////////////////////////////////////////////

  check(url: string) {
  try {
    new URL(url);
  } catch (err) {
    throw new BadRequestException('Invalid URL format');
  }
}
  /////////////////////////////////////////////////////////////////
  
shorten(dto: CreateUrlDto): { shortCode: string; shortUrl: string }{
    const { url } = dto;
    if (!url) throw new BadRequestException('URL is required');
    this.check(url);

    const records =  this.readAll();

    const existing = records.find((r) => r.originalUrl === url);
    if (existing) {
      return {
        shortCode: existing.shortCode,
        shortUrl: `${this.baseURL}/${existing.shortCode}`,
      };
    }

    let shortCode = this.generateShortCode(url);
    let attempt = 0;
    while (records.some((r) => r.shortCode === shortCode)) {
      attempt += 1;
      shortCode = this.generateShortCode(url + attempt.toString());
    }

    const record: UrlRecord = {
      shortCode,
      originalUrl: url,
      createdAt: new Date()
    };

    records.push(record);
    this.writeAll(records);

    return {
      shortCode,
      shortUrl: `${this.baseURL}/${shortCode}`,
    };
  }

    getOriginalUrl(shortCode: string): string {
    const records = this.readAll();
    const found = records.find((r) => r.shortCode === shortCode);
    if (!found) throw new NotFoundException('Short code not found');
    return found.originalUrl;
  }

}