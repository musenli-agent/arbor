#!/usr/bin/env node

import { Context } from '@musenli/arbor-cordis'
import { pathToFileURL } from 'node:url'
import Loader from '@musenli/arbor-cordis-plugin-loader'

const ctx = new Context()
ctx.baseUrl = pathToFileURL(process.cwd()).href + '/'

await ctx.plugin(Loader)
await ctx.loader.create({
  name: '@musenli/arbor-cordis-plugin-include',
  config: {
    path: './cordis.yml',
  },
})
