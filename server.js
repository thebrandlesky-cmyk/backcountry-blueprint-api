import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Backcountry Blueprint API is running." });
});

app.get("/env-check", (req, res) => {
  res.json({
    template_id: process.env.APITEMPLATE_TEMPLATE_ID || null,
    api_key_exists: !!process.env.APITEMPLATE_API_KEY
  });
});

const testPayload = {
  trip: {
    blueprint_number: "001",
    title: "Island Lake Kayak & Camp",
    subtitle: "Kayak In • Camp • Fish",
    tagline: "Plan less. Get out more.",
    location_name: "Island Lake (Peabody WMA, Ken Unit), Ohio County, KY",
    duration: "Weekend (1–2 nights)",
    trip_type: "Kayak-in basecamp + fishing",
    best_season: "Early spring (spawn season)",
    physical_difficulty: "Easy (with wind caution)",
    logistics_difficulty: "Intermediate",
    vehicle: "Must haul a kayak/canoe",
    signal: "Spotty",
    permits_fees: "$15 Peabody WMA user permit (age 16+) + KY fishing license",
    mission: "Set a simple basecamp, fish at your pace, and leave feeling reset.",
    route_insight: "Wind is the biggest factor on this trip. A short paddle can turn into a grind quickly, especially when you are loaded down with camp gear.",
    route_summary: {
      start_launch: "37.28605, -86.89593",
      paddle_distance: "~0.75 miles",
      paddle_time: "~30 minutes in normal conditions",
      camp_base: "Bowfin Point",
      camp_coordinates: "37.27685, -86.90258",
      fishing_focus: "Islands, timber edges, and sheltered coves near camp"
    },
    waypoint_1: { id: "W1", name: "Start / Parking / Launch", coords: "37.28605, -86.89593", notes: "Unpaved ramp; small-craft friendly" },
    waypoint_2: { id: "W2", name: "Camp A (Primary): Bowfin Point", coords: "37.27685, -86.90258", notes: "Dispersed / primitive; shade; private feel" },
    waypoint_3: { id: "W3", name: "Camp Clearing (Alt Camp)", coords: "37.27738, -86.90467", notes: "Clearing suitable for camping" },
    waypoint_4: { id: "W4", name: "Alternate Ramp", coords: "37.26784, -86.90565", notes: "Good alternate start or exit" },
    waypoint_5: { id: "W5", name: "Alternate Ramp", coords: "37.27450, -86.90678", notes: "Good alternate start or exit" },
    camp_primary_name: "Camp Option A (Primary): Bowfin Point",
    camp_primary_coords: "37.27685, -86.90258",
    camp_primary_why: "Private feel, good shade in summer, and a solid base for nearby coves and islands.",
    camp_primary_notes: "Keep fires small and contained. Fully extinguish before sleep and before leaving.",
    camp_backup_name: "Camp Option B (Backup): Camp Clearing",
    camp_backup_coords: "37.27738, -86.90467",
    camp_backup_why: "A simple fallback if your primary spot is taken or wind pushes you into a different line.",
    camp_backup_notes: "If conditions change, prioritize sheltered shoreline and shorten crossings.",
    field_note: "The first night I had fish on the stringer and heard movement in the dark. When I shined my light out, I saw a big bowfin cruising the edge. I set a jug line with a chunk of bluegill and landed him overnight. That is how Bowfin Point got its name.",
    essential_1: "Sleep / shelter setup",
    essential_2: "Water and storage containers",
    essential_3: "Food and cook kit",
    essential_4: "Navigation with offline map",
    essential_5: "Light and backup batteries",
    essential_6: "Basic first aid kit",
    addon_1: "PFD, whistle, and dry bags",
    addon_2: "Spare paddle",
    addon_3: "Small kayak anchor and line management",
    addon_4: "Fishing kit for bass, bluegill, crappie, catfish, and bowfin",
    addon_5: "Saw, hatchet, and backup firestarter",
    addon_6: "Bilge pump or sponge",
    water_plan: "Bring all water you need. Plan extra for cooking, cleanup, and warmer weather. Do not wing it on this trip.",
    rig_1_name: "Live Red Worm",
    rig_1_desc: "A reliable multi-species setup for bluegill and more. A size 6 hook with a small split shot works well. Let the worm trail behind the hook, and use a slip-bobber if needed.",
    rig_2_name: "Berkley Gulp Minnow",
    rig_2_desc: "Good when you want bait-like action without constantly re-baiting. A solid option when you want to cover water and keep things simple.",
    rig_3_name: "Slow Worm for Bass",
    rig_3_desc: "Best in cooler water and early spring conditions. Pair an artificial worm with a bullet weight and fish it slow around likely structure.",
    wind_control: "If the wind is moving you, anchor down in coves. A good starting move is to anchor in around 15 feet and cast toward structure or shallower edges. You can also ease the anchor up and use a controlled micro-drift before resetting.",
    where_to_start: "Start in sheltered coves if the wind is up. Work timber edges and around the islands. If you find active fish, slow down and milk the area.",
    known_risks: "Storms, high wind, and wind-driven chop are the biggest risks here.",
    safety_plan: "If wind is building, shorten crossings and fish sheltered water. Use alternate ramps for a safer or shorter exit if needed. Always tell someone your launch point and expected return time.",
    turnaround_mindset: "This trip is supposed to be fun. If conditions turn, you are not failing by bailing. You are doing it right.",
    leave_no_trace: "Pack out everything, respect other campers, and keep noise low.",
    regulations: "Verify current closures, permits, fees, and all hunting or fishing rules before you go.",
    fire_rules: "Fires may be restricted by burn bans or local conditions. Check current burn bans and local alerts before heading out.",
    coordinate_disclaimer: "Coordinates and route information are provided for convenience and are based on personal planning and GPS-marked points. Conditions, access, land ownership, closures, and regulations can change.",
    no_affiliation: "This product is not affiliated with Gaia GPS, Google, or any land agency."
  }
};

async function createPdf(payload) {
  const templateId = process.env.APITEMPLATE_TEMPLATE_ID;
  const apiKey = process.env.APITEMPLATE_API_KEY;

  const response = await axios.post(
    `https://rest.apitemplate.io/v2/create-pdf?template_id=${templateId}`,
    payload,
    {
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
}

app.get("/test-pdf", async (req, res) => {
  try {
    const data = await createPdf(testPayload);
    res.json({
      ok: true,
      pdf_url: data.download_url || null,
      raw: data
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: "Failed to generate PDF",
      details: error?.response?.data || error.message
    });
  }
});

app.post("/generate-blueprint-pdf", async (req, res) => {
  try {
    const userTrip = req.body?.trip || {};

    // fallback defaults (your known working structure)
    const defaults = testPayload.trip;

    // merge user data over defaults
    const mergedTrip = { ...defaults, ...userTrip };

    const payload = {
      trip: mergedTrip
    };

    const data = await createPdf(payload);

    res.json({
      ok: true,
      pdf_url: data.download_url || null,
      raw: data
    });

  } catch (error) {
    res.status(500).json({
      ok: false,
      error: "Failed to generate PDF.",
      details: error?.response?.data || error.message
    });
  }
});
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Backcountry Blueprint API listening on port ${port}`);
});
