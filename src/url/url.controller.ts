import { Controller, Get, Post, Body, Param, Res } from '@nestjs/common';
import { UrlService } from './url.service';
import { CreateUrlDto } from './dto/create-url.dto';
import type { Response } from 'express';

@Controller()
export class UrlController {
  constructor(private readonly urlService: UrlService) {}

  @Post('shorten')
  shorten(@Body() createUrlDto: CreateUrlDto) {
    return this.urlService.shorten(createUrlDto);
  }

  @Get(':shortCode')
  async redirect(
    @Param('shortCode') shortCode: string,
    @Res() res: Response
  ) {
    const originalUrl = await this.urlService.getOriginalUrl(shortCode);

    if (!originalUrl) {
      return res.status(404).json({ message: "URL not found" });
    }

    return res.redirect(originalUrl);
  }
}