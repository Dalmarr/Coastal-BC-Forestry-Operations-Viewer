# Coastal BC Forestry Operations Viewer

[**Open the viewer**](https://dalmarr.github.io/Coastal-BC-Forestry-Operations-Viewer/webapp/) · [Operations dashboard](https://sqg.maps.arcgis.com/apps/dashboards/0630960a921a4c0a94dac14c3e672151) · [Web map](https://sqg.maps.arcgis.com/apps/mapviewer/index.html?webmap=24aa3af7044247798c4ecf2d001fde60)

Which field reports need attention before a harvest plan moves forward? I built this viewer to explore that question across **14 planning units and 63 field observations** in the Campbell River region of Vancouver Island, British Columbia.

The planning units, field reports, crews and schedules are simulated. The forest inventory, roads and stream network come from provincial datasets. This independent project is for demonstration only.

[![The forestry viewer with PU-006 selected, both groups of filters and the first of nine linked observations](images/viewer.webp)](https://dalmarr.github.io/Coastal-BC-Forestry-Operations-Viewer/webapp/)

## Try a field review

1. In the [dashboard](https://sqg.maps.arcgis.com/apps/dashboards/0630960a921a4c0a94dac14c3e672151), set **Unit Priority** to **Critical**. One unit remains, with four open observations. Three need attention at High or Critical severity.
2. In the [viewer](https://dalmarr.github.io/Coastal-BC-Forestry-Operations-Viewer/webapp/), set **Planning Units → Priority** to **Critical**. Select **PU-006**. This 84.2 ha harvest plan is under review. With both observation filters clear, the card lets you step through nine reports.
3. Zoom in and select the red diamond for **OBS-023**, a simulated stream crossing. Compare the point with the stream line. Use **Clear Filters** to restore the full map.

## Explaining the stream distance

A mapped stream crosses PU-006, so the unit card correctly reports **0 m**. The observation point is **159 m** from the nearest stream line in the same extract. A reviewer could check the recorded coordinates and the completeness of the mapped stream network before relying on the report.

[![Map of PU-006 showing the dashed 159 metre line from OBS-023 to the nearest mapped stream](images/pu-006.svg)](https://sqg.maps.arcgis.com/apps/mapviewer/index.html?webmap=24aa3af7044247798c4ecf2d001fde60)

*Detail from the project geodatabase in BC Albers. The line measures straight-line distance from the point. Select the illustration to open the web map.*

## How the pieces work together

| Component | Implementation |
| --- | --- |
| **ArcGIS Pro** | I prepared provincial layers in BC Albers, created the operational schema and calculated unit attributes from polygon overlaps and nearest features. |
| **ArcGIS Online** | The web map provides the shared cartography. An editable observation layer feeds a read-only public view. |
| **JavaScript viewer** | The ArcGIS Maps SDK for JavaScript, Calcite, Open Props and Motion power the interface. The viewer queries matching unit IDs and limits observations to those IDs. Selecting a point opens its record in the card. |
| **ArcGIS Dashboards** | Unit priority and activity selectors connect the map, indicators, charts and list. The list highlights open High and Critical observations. |

<details>
<summary>View the unfiltered dashboard</summary>

[![Dashboard showing 14 planning units, 4 active units, 24 open observations and 11 open High or Critical observations](images/operations-dashboard.webp)](https://sqg.maps.arcgis.com/apps/dashboards/0630960a921a4c0a94dac14c3e672151)

</details>

## Keeping forest detail high, and credit usage low

A 155 MB hosted Vegetation Resources Inventory (VRI) layer was consuming the project's ArcGIS Online storage credits. I switched to a provincial REST service during the redesign, then built a hybrid layer from the 2025 inventory.

I kept whole stands within 2 km of the planning units. Farther away, I simplified shared boundaries and dissolved neighbouring polygons by leading species. The resulting layer has **73.6% fewer vertices**. The planning units keep their own age and species summaries, so changing the reference overlay leaves those results intact.

| Local geodatabase measure | Original extract | Hybrid layer |
| --- | ---: | ---: |
| Features | 71,670 | 23,172 |
| Vertices | 4,295,307 | 1,132,242 |

These counts describe geometry complexity. ArcGIS Online storage and credit consumption require separate measurements.

[Data sources and processing notes](docs/data_sources.md) · [Analysis and validation](docs/field-review.md) · [Code licence](LICENSE)

## Run locally

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the viewer on localhost](http://127.0.0.1:8000/webapp/). The live map requires internet access and publicly accessible ArcGIS services.

Contains information licensed under the [Open Government Licence – British Columbia](https://www2.gov.bc.ca/gov/content/data/open-data/open-government-licence-bc). Provincial sources include VRI 2025 Forest Vegetation Composite Rank 1, Forest Tenure Road Section Lines and the Freshwater Atlas Stream Network.
