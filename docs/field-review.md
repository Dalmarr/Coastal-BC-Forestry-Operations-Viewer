# From a planning unit to a field observation

[Project overview](../README.md) · [Source inventory](data_sources.md)

The example uses simulated planning and inspection records in the Campbell River region of Vancouver Island. The measurements use the project extracts in NAD83 / BC Albers (EPSG 3005). The results describe this snapshot and can change with a new inventory, revised boundaries or updated hydrography.

## Reading PU-006

| Question | Measurement | Interpretation |
| --- | --- | --- |
| How large is the unit? | 84.2 ha | Area of the planning polygon in square metres divided by 10,000, displayed to one decimal place. |
| Which species code leads? | YC | The VRI polygon with the largest area of overlap supplies its first species code. This does not estimate the proportion of the entire unit occupied by that species. |
| What is the average stand age? | 298 yr | Of 41 VRI polygons with positive overlap, 31 have a projected age. Their unweighted mean is 297.84 years. Each valid polygon contributes once, regardless of overlap area. |
| How close is a road? | 40 m | Shortest distance between the unit polygon and a mapped forest road, rounded to metres. This provides no information about driveability. |
| How close is a stream? | 0 m | A stream intersects the polygon. A point inside the unit can still be some distance from a stream. |

## Review the four open observations

The unit has nine reports. Four are open and three of those meet the dashboard's High or Critical threshold.

| Record | Type | Severity | In the priority list |
| --- | --- | --- | --- |
| OBS-023 | Stream Crossing | Critical | Yes |
| OBS-021 | Access | High | Yes |
| OBS-024 | Drainage | High | Yes |
| OBS-028 | Access | Moderate | No |

![PU-006 and the shortest distance from the simulated crossing point to the stream network](../images/pu-006.svg)

The shortest distance from OBS-023 to the nearest point along the mapped stream network is 159.05 m before rounding to a whole metre. The inspection type describes what the crew reported in the scenario. The distance flags a question about location or map coverage. It cannot establish that a crossing exists or that the crew made an error.

## Inventory processing

The full 2025 VRI extract supplies the calculations. Stands touching a unit only at a boundary contribute no area. The calculation excludes missing `PROJ_AGE_1` values while retaining recorded zeros. The first species code, `SPECIES_CD_1`, comes from the stand with the largest overlap.

For the hybrid map layer I retained 3,044 complete stands in the 2 km neighbourhood of the units. Outside that area I simplified the polygon coverage with a 25 m tolerance and merged adjacent polygons sharing a leading species code. Records without a code stayed separate. The result contains 14,025 generalized features with a species code and 6,103 without one. The `VRI_DETAIL` field identifies the level of detail. Use the original inventory for new stand-level analysis.

The provincial REST service provided temporary map context during the change. The JavaScript cards read the stored summaries from the planning layer. Recalculate the summaries when the planning boundaries or the inventory year change.

## Application behaviour

- In [app.js](../webapp/js/app.js), a hit test identifies the planning unit and any selected observation. The unit card uses `Avg_Age_yr` and `Leading_Species`, with `Lead_Species` supported for the earlier schema.
- In [filters.js](../webapp/js/filters.js), a planning filter queries the matching `Unit_ID` values. The observation layer combines the corresponding `Related_Unit` values with the severity and status filters. No matching unit IDs means no observation points.
- In [observations.js](../webapp/js/observations.js), the viewer queries related reports when a unit is selected and locates a clicked observation by its object ID. After changing filters, select the unit again to review the updated set.
- A unit selection highlights the polygon and populates the cards. Clicks outside a planning unit can still open configured map pop-ups.

## Reproducible checks

| Action | Expected result in the sample data |
| --- | --- |
| Open the dashboard with no filters | 14 units, 4 active units, 24 open observations and 11 open High or Critical observations |
| Set Unit Priority to Critical | 1 unit, 0 active units, 4 open observations and 3 open High or Critical observations |
| In the viewer, select PU-006 with no observation filters | 9 reports, leading species YC and an average age of 298 years |
| Filter observations to Open and High, then select PU-006 | OBS-021 and OBS-024 |
| Combine Critical unit priority with Active unit status | No matching units or observation points |
| Clear filters and select PU-003 or PU-012 | Age unavailable. Their species codes remain visible. |
| Select PU-004 | The card shows an age of 221 years and an unavailable species code. |

The data contain 12 populated stand ages across 14 units. A missing species code does not suppress a valid age, and a missing age does not suppress a valid species code.

Contains information licensed under the [Open Government Licence – British Columbia](https://www2.gov.bc.ca/gov/content/data/open-data/open-government-licence-bc). Operational data are simulated.
