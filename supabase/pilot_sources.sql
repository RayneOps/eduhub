-- Production registry. Review terms, then enable individual sources in Admin.
insert into public.sources(name,base_url,crawler_type,priority,enabled,trusted,max_pages,crawl_frequency_hours) values
('www.opportunitiesforafricans.com','https://www.opportunitiesforafricans.com/','beautifulsoup','normal',false,false,5,24),
('www.scholarshipregion.com','https://www.scholarshipregion.com/','beautifulsoup','normal',false,false,5,24),
('www.tonyelumelufoundation.org','https://www.tonyelumelufoundation.org/','beautifulsoup','normal',false,false,5,24),
('www.oneyoungworld.com','https://www.oneyoungworld.com/scholarships','beautifulsoup','normal',false,false,5,24),
('www.mtn.ng','https://www.mtn.ng/scholarships/','beautifulsoup','normal',false,false,5,24),
('au.int','https://au.int/en/announcements','beautifulsoup','normal',false,false,5,24),
('www.unicef.org','https://www.unicef.org/careers/internships','beautifulsoup','normal',false,false,5,24),
('mastercardfdn.org','https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/','beautifulsoup','normal',false,false,5,24),
('www.hultprize.org','https://www.hultprize.org/','beautifulsoup','normal',false,false,5,24),
('www.mandelarhodes.org','https://www.mandelarhodes.org/news-impact/','beautifulsoup','normal',false,false,5,24),
('cscuk.fcdo.gov.uk','https://cscuk.fcdo.gov.uk/','beautifulsoup','normal',false,false,5,24),
('awardfellowships.org','https://awardfellowships.org/','beautifulsoup','normal',false,false,5,24),
('diamondchallenge.org','https://diamondchallenge.org/','beautifulsoup','normal',false,false,5,24),
('d-prize.org','https://d-prize.org/','beautifulsoup','normal',false,false,5,24),
('www.womentechsters.org','https://www.womentechsters.org/','beautifulsoup','normal',false,false,5,24),
('www.scholars4dev.com','https://www.scholars4dev.com/','beautifulsoup','normal',false,false,5,24),
('www.worldbank.org','https://www.worldbank.org/en/programs/scholarships','beautifulsoup','normal',false,false,5,24),
('stipendiumhungaricum.hu','https://stipendiumhungaricum.hu/','beautifulsoup','normal',false,false,5,24),
('www.isdb.org','https://www.isdb.org/scholarships','beautifulsoup','normal',false,false,5,24),
('www.chevening.org','https://www.chevening.org/scholarship/nigeria/','beautifulsoup','normal',false,false,5,24)
on conflict(base_url) do nothing;
