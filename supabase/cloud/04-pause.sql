-- Optional. Pauses only these pilot sources. Does not delete collected data.
update public.sources set enabled=false
where base_url in ('https://www.mtn.ng/scholarships/','https://www.oneyoungworld.com/scholarships','https://stipendiumhungaricum.hu/');
