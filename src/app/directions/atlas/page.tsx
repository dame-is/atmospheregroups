import type { Metadata } from "next";
import { Atlas, type StopView } from "@/components/directions/atlas/Atlas";
import { MOBILE, OVERVIEW_MOBILE_X, OVERVIEW_X } from "@/components/directions/atlas/camera";
import { atlasFonts } from "@/components/directions/atlas/fonts";
import { Gazetteer } from "@/components/directions/atlas/Gazetteer";
import { gridRef, H, type Pt, STOPS, W } from "@/components/directions/atlas/geo";
import { MapSvg } from "@/components/directions/atlas/MapSvg";
import { buildTerrain } from "@/components/directions/atlas/terrain";

export const metadata: Metadata = {
  title: "Atlas · Directions",
};

// Frames the overview before the page's JavaScript loads, so the first paint
// is the map rather than its top left corner. Matches overviewCam().
const boot = `(function(){try{var d=document.documentElement,w=d.clientWidth,h=innerHeight,z=Math.max(w/${W},h/${H}),hw=w/2/z,x=Math.min(${W}-hw,Math.max(hw,w<${MOBILE}?${OVERVIEW_MOBILE_X}:${OVERVIEW_X}));d.style.setProperty("--atlas-cam","translate("+(w/2-x*z)+"px,"+(h/2-${H / 2}*z)+"px) scale("+z+")")}catch(e){}})()`;

export default function AtlasPage() {
  const terrain = buildTerrain();
  const summit: Pt = [terrain.summit.x, terrain.summit.y];
  const stops: StopView[] = STOPS.map((st) => {
    const focus = st.id === "standard" ? summit : st.focus;
    const meta = st.id === "standard" ? [...st.meta, `${terrain.summit.m} m`] : st.meta;
    return { ...st, focus, meta, grid: gridRef(focus), elev: terrain.metersAt(focus) };
  });

  return (
    <div className={atlasFonts}>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
      <script dangerouslySetInnerHTML={{ __html: boot }} />
      <Atlas map={<MapSvg />} mini={terrain.mini} stops={stops}>
        <Gazetteer summit={summit} />
      </Atlas>
    </div>
  );
}
