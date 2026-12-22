select name,enabled,status,last_crawled,next_crawl,robots_status,last_error
from public.sources where enabled order by last_crawled desc nulls last;
select status,count(*) from public.raw_pages group by status;
select status,count(*) from public.opportunities where not is_demo group by status;
