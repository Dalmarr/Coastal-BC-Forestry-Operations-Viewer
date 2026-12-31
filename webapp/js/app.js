//Import filtering and observation functions
import { setupFilters } from "./filters.js";
import { setupObservations, showRelatedObservations } from "./observations.js";
import { revealPlanningUnit } from "./animations.js";

//Get the ArcGIS map component and wait for it to load
const mapView = document.querySelector("#mapView");

await mapView.viewOnReady();

const map = mapView.map;
await map.loadAll();


//Find the two layers used by the custom application tools
const planningLayer = map.allLayers.find(layer => layer.title === "Planning_Units_web");

const observationsLayer = map.allLayers.find(layer => layer.title === "Field_Observations_public");


//Set up the filters and observation navigation
setupFilters(planningLayer, observationsLayer);
setupObservations(observationsLayer);


// Use the cards for unit clicks, including clicks over a stream or road.
// This only controls the local viewer. The saved web map stays unchanged.
const view = mapView.view;
view.popupEnabled = false;
let selectionHighlight;
let lastClick = 0;

mapView.addEventListener("arcgisViewClick", async event => {
    const click = ++lastClick;
    view.closePopup();

    const { results } = await mapView.hitTest(event.detail, {
        include: [planningLayer, observationsLayer]
    });
    if (click !== lastClick) return;

    const graphicFor = layer => results.find(result =>
        result.type === "graphic" && result.graphic.layer === layer
    )?.graphic;

    const unit = graphicFor(planningLayer);
    if (!unit) {
        // Preserve the configured pop-ups for features outside planning units.
        if (event.detail.mapPoint) {
            try {
                await view.openPopup({ location: event.detail.mapPoint, fetchFeatures: true });
            } catch (error) {
                // Opening or closing another popup cancels a pending open.
                if (click === lastClick && error.name !== "AbortError") {
                    console.warn("Could not open map popup", error);
                }
            }
        }
        return;
    }

    const objectId = unit.attributes[planningLayer.objectIdField];
    const selectedObservation = graphicFor(observationsLayer);
    const observationId = selectedObservation?.attributes[observationsLayer.objectIdField];

    //Query the full planning unit record
    const query = planningLayer.createQuery();

    query.objectIds = [objectId];
    query.outFields = ["*"];
    query.returnGeometry = false;

    const result = await planningLayer.queryFeatures(query);

    if (click !== lastClick || result.features.length === 0) return;

    // A custom selection needs its own highlight when the popup is closed.
    const layerView = await view.whenLayerView(planningLayer).catch(() => null);
    if (click !== lastClick) return;
    selectionHighlight?.remove();
    selectionHighlight = layerView?.highlight(objectId);


    //Get the planning unit attributes
    const a = result.features[0].attributes;
    const unitId = a.Unit_ID;


    //Format selected planning unit values
    const area = a.Area_ha != null
            ? `${Number(a.Area_ha).toFixed(1)} ha`
            : "—";

    // The original and enriched planning layers use different species field names.
    const species = [a.Leading_Species, a.Lead_Species]
        .find(value => typeof value === "string" && value.trim() !== "");

    const age = a.Avg_Age_yr;
    const averageAge = age != null && String(age).trim() !== ""
        && Number.isFinite(Number(age)) && Number(age) >= 0
        ? `${Number(age).toFixed(0)} yr`
        : "Age unavailable";

    const nearestRoad = a.Nearest_Road_m != null
            ? `${Number(a.Nearest_Road_m).toFixed(0)} m`
            : "—";

    const nearestStream = a.Nearest_Stream_m != null
            ? `${Number(a.Nearest_Stream_m).toFixed(0)} m`
            : "—";


    //Display selected planning unit information
    document.querySelector("#unitDetails").innerHTML = `
    <div class="unit-summary">

        <div class="unit-summary-header">
            <div>
                <span class="unit-eyebrow">Planning unit</span>
                <h3 class="unit-id">${unitId}</h3>
            </div>

            <div class="unit-badges">
                <span
                    class="unit-badge unit-status"
                    data-status="${a.Status}">
                    ${a.Status}
                </span>

                <span
                    class="unit-badge unit-priority"
                    data-priority="${a.Priority}">
                    ${a.Priority}
                </span>
            </div>
        </div>

        <div class="unit-activity">
            <span class="unit-activity-label">Activity</span>
            <span class="unit-activity-value">${a.Activity ?? "—"}</span>
        </div>

        <dl class="unit-metrics">

            <div class="unit-metric">
                <dt>Area</dt>
                <dd>${area}</dd>
            </div>

            <div class="unit-metric">
                <dt>Average stand age</dt>
                <dd>${averageAge}</dd>
            </div>

            <div class="unit-metric unit-metric-wide">
                <dt>Leading species</dt>
                <dd id="unitLeadingSpecies"></dd>
            </div>

            <div class="unit-metric">
                <dt>Nearest road</dt>
                <dd>${nearestRoad}</dd>
            </div>

            <div class="unit-metric">
                <dt>Nearest stream</dt>
                <dd>${nearestStream}</dd>
            </div>

        </dl>

    </div>
`;
    document.querySelector("#unitLeadingSpecies").textContent =
        species?.trim() ?? "Species unavailable";
    revealPlanningUnit();


    //Load field observations related to the selected planning unit
    await showRelatedObservations(unitId, observationId);
});