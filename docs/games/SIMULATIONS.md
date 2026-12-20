|Version|Plan|Mean|Min|Max|SD|Education|Health|Roads|Food|Jobs|Ecology|Mood|Debt|Reserve|Revenue|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|1|Schools|69.52|68|72|0.93|92.4|63.9|15.0|54.6|79.9|62.0|61.3|2.0|83.1|105.2|
|1|Care|68.11|67|71|1.11|35.0|92.5|17.5|84.6|70.0|54.5|73.8|2.0|65.8|100.4|
|1|Growth|71.37|70|72|0.52|41.6|45.0|82.3|59.3|100.0|52.0|64.6|2.0|34.3|132.0|
|1|Green|61.14|57|66|2.40|44.9|43.6|24.6|83.9|69.9|99.7|61.6|2.0|13.8|101.8|
|1|Saving|58.02|57|63|1.89|37.4|42.4|27.4|57.0|62.4|54.4|53.2|2.0|244.3|99.9|
|1|Balanced|71.06|68|75|1.39|64.8|58.8|43.7|72.7|98.6|70.2|68.8|2.0|19.4|121.9|
|2|Schools|69.56|66|75|1.46|90.8|67.2|12.8|51.5|75.3|63.8|61.0|0.0|106.9|102.2|
|2|Care|68.34|65|72|1.15|35.1|95.9|14.5|81.5|66.9|55.4|73.5|0.0|88.2|98.3|
|2|Growth|72.34|70|75|1.03|41.9|49.3|80.0|56.0|100.0|53.8|65.2|0.0|58.6|131.3|
|2|Green|65.87|61|70|1.34|45.0|46.9|22.8|81.3|66.9|99.4|61.6|0.0|37.0|100.5|
|2|Saving|57.98|55|66|1.63|36.7|46.3|24.3|53.0|58.4|55.3|52.7|0.0|265.5|96.5|
|2|Balanced|74.07|67|79|1.54|64.4|63.4|41.4|70.0|95.9|71.9|69.1|0.0|40.3|119.7|

## Method and interpretation

Run `npm run simulate`. [The policy script](https://github.com/RayneOps/codex-workspace/blob/ee5656e3bc10f23347d37a3ba899954df5d7f0c6/eduhub-arcade/tests/policies.ts) uses 500 shared seed strings from 0 to 499 per strategy per edition, 6,000 ten-year terms in total. SD is the population standard deviation of final scores. Other numeric columns after SD are mean final indices or balances in millions. Revenue is the projection after year ten. The same seed gives each policy the same events within a version. Editions have different decks.

The six policies use percentages of available funds in department order. Schools uses 30/20/10/12/9/5, Care 12/29/11/22/10/4, Growth 13/12/28/12/24/3, Green 15/14/13/22/11/18, Saving 14/14/14/14/9/4 and Balanced 20/17/17/17/15/7. Round each down and save the remainder. Take paid option A when cash covers it, otherwise accept the free response. In v2 repay up to two extra credits after the first event. This common debt policy explains the zero mean final debt. It does not imply all players finish debt-free.

The original four policies applied a common surplus top-up, often raising employment first. That made budgets converge. The original deck also exposed every campaign to exactly the same ten effects in different orders. Percentage plans retain more of their intended differences. The expanded deck increases variety without changing the model’s score weights. The v2 means span 57.98 to 74.07 compared with 70.80 to 72.17 in the earlier four-policy run. This comparison changes both the policy set and the deck. It cannot isolate a causal deck effect.

Balanced leads v2 on mean score, yet its minimum of 67 trails Growth’s 70. Growth leads on revenue, Care on health, Schools on education, Green on ecological health and Saving on cash. Reserves above 25 receive no extra resilience points. The indicators explain why accumulating cash does not maximize the weighted score. No tested plan leads on every objective. This sample is not a proof of global optimality.
