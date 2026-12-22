import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dispatch} from './dispatch.mjs';
const env={NEXT_PUBLIC_API_URL:'https://api.example.org', CRON_SECRET:'a'.repeat(40)};
test('dispatch uses a private POST without redirects',async()=>{
  await dispatch(env, async(url,opts)=>{
    assert.equal(url,'https://api.example.org/api/internal/crawl');
    assert.equal(opts.method,'POST');
    assert.equal(opts.redirect,'error');
    assert.equal(opts.headers.Authorization,'Bearer '+env.CRON_SECRET);
    return Response.json({status:'ok',crawl:'idle',pages:{}});
  });
});
test('rejects invalid configuration and failed jobs',async()=>{
  await assert.rejects(dispatch({}),/CRON_SECRET/);
  await assert.rejects(dispatch({...env,NEXT_PUBLIC_API_URL:'http://api.example.org'}),/HTTPS/);
  await assert.rejects(dispatch(env,async()=>new Response('',{status:503})),/503/);
});
