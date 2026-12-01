import { useEffect, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AdvancedMarker, Map, useMap } from "@vis.gl/react-google-maps";
import { HAS_MAPS_API, PROPERTY_LOCATION_ID } from "@/maps";
import { formatCompactPrice } from "@/lib/siteFormat";
import type { TProperty } from "@/queries/type";

// Advanced markers need a map ID; Google's demo ID keeps dev builds working.
const MAP_ID = PROPERTY_LOCATION_ID || "DEMO_MAP_ID";
const DURANGO = { lat: 24.0277, lng: -104.6532 };

function MapUnavailable({ className = "" }: { className?: string }) {
    return (
        <div className={`grid place-items-center bg-[#e8edf4] text-sm text-ink-3 ${className}`}>
            Mapa no disponible
        </div>
    );
}

/** A single location: blue dot with a soft halo. */
export function SingleMap({
    lat,
    lon,
    className = "",
    zoom = 15,
}: {
    lat: number;
    lon: number;
    className?: string;
    zoom?: number;
}) {
    if (!HAS_MAPS_API) return <MapUnavailable className={className} />;
    return (
        <Map
            className={className}
            mapId={MAP_ID}
            defaultCenter={{ lat, lng: lon }}
            defaultZoom={zoom}
            gestureHandling="cooperative"
            disableDefaultUI
            zoomControl
            clickableIcons={false}
        >
            <AdvancedMarker position={{ lat, lng: lon }}>
                <div className="grid size-14 place-items-center rounded-full bg-sbr-blue/20">
                    <div className="size-[18px] rounded-full border-[3px] border-white bg-sbr-blue shadow-[0_4px_12px_rgb(8_51_87/0.4)]" />
                </div>
            </AdvancedMarker>
        </Map>
    );
}

function FitBounds({ points }: { points: google.maps.LatLngLiteral[] }) {
    const map = useMap();
    useEffect(() => {
        if (!map || !points.length) return;
        if (points.length === 1) {
            map.setCenter(points[0]);
            map.setZoom(15);
            return;
        }
        const bounds = new google.maps.LatLngBounds();
        points.forEach((p) => bounds.extend(p));
        map.fitBounds(bounds, 48);
        // Never zoom in past street level on tight clusters.
        const once = map.addListener("idle", () => {
            if ((map.getZoom() ?? 0) > 15) map.setZoom(15);
            once.remove();
        });
    }, [map, points]);
    return null;
}

/** Listing map: price pins, synced with the hovered card. */
export function PropertyMap({
    properties,
    activeId,
    onHover,
    className = "",
}: {
    properties: TProperty[];
    activeId?: string | null;
    onHover?: (id: string | null) => void;
    className?: string;
}) {
    const navigate = useNavigate();
    const located = useMemo(() => properties.filter((p) => p.lat && p.lon), [properties]);
    const points = useMemo(() => located.map((p) => ({ lat: p.lat, lng: p.lon })), [located]);

    if (!HAS_MAPS_API) return <MapUnavailable className={className} />;
    return (
        <Map
            className={className}
            mapId={MAP_ID}
            defaultCenter={DURANGO}
            defaultZoom={12}
            gestureHandling="greedy"
            disableDefaultUI
            zoomControl
            clickableIcons={false}
        >
            <FitBounds points={points} />
            {located.map((p) => {
                const active = p.id === activeId;
                const label = formatCompactPrice(p.price);
                return (
                    <AdvancedMarker
                        key={p.id}
                        position={{ lat: p.lat, lng: p.lon }}
                        zIndex={active ? 1000 : 0}
                        title={label}
                        onClick={() =>
                            navigate({
                                to: "/propiedades/$contract/$slug",
                                params: { contract: p.contract || "venta", slug: p.slug },
                            })
                        }
                        onMouseEnter={() => onHover?.(p.id)}
                        onMouseLeave={() => onHover?.(null)}
                    >
                        <div
                            className="inline-flex flex-col items-center transition-transform duration-[250ms] ease-[var(--ease-out-soft)]"
                            style={{ transform: `scale(${active ? 1.12 : 1})` }}
                        >
                            <span
                                className={`whitespace-nowrap rounded-full px-2.5 py-[7px] text-xs font-semibold leading-none tracking-[-0.01em] shadow-[0_6px_16px_-6px_rgba(8,51,87,.45)] ${
                                    active
                                        ? "bg-sbr-blue text-white"
                                        : "bg-white text-ink ring-1 ring-[rgba(8,51,87,.08)]"
                                }`}
                            >
                                {label}
                            </span>
                            <span
                                className={`-mt-1 size-2 rotate-45 ${active ? "bg-sbr-blue" : "bg-white"}`}
                            />
                        </div>
                    </AdvancedMarker>
                );
            })}
        </Map>
    );
}
