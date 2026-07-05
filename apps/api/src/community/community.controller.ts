import { Controller, Get, Query } from '@nestjs/common';

import type { CommunityQuery } from './community.service';
import { CommunityService } from './community.service';

@Controller('api/community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Get()
  findPublic(@Query() query: CommunityQuery) {
    return this.communityService.findPublic(query);
  }
}
