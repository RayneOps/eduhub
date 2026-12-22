-- After checking the providers' current terms, enable just the approved entries.
-- Remove a URL from the IN list to keep it disabled. No automatic publishing.
update public.sources
set enabled=true, trusted=false, max_pages=3, crawl_frequency_hours=24, next_crawl=now()
where status <> 'running' and crawler_type='beautifulsoup' and base_url in (
 'https://www.mtn.ng/scholarships/',
 'https://www.oneyoungworld.com/scholarships',
 'https://stipendiumhungaricum.hu/'
)
returning name,enabled,next_crawl;
