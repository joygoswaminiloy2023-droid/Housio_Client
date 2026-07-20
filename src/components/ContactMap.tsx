'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet with Next.js
if (typeof window !== 'undefined') {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
}

// Custom marker icon
const customIcon = typeof window !== 'undefined' ? L.divIcon({
    className: 'custom-marker',
    html: `<div class="w-8 h-8 bg-[#FF5E14] rounded-full flex items-center justify-center shadow-lg shadow-[#FF5E14]/30 border-2 border-white">
            <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
            </svg>
          </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
}) : null;

interface ContactMapProps {
    position: [number, number];
}

const ContactMap = ({ position }: ContactMapProps) => {
    return (
        <MapContainer
            center={position}
            zoom={15}
            style={{ height: '100%', width: '100%', minHeight: '450px' }}
            className="z-0 w-full h-full rounded-3xl"
            zoomControl={true}
            scrollWheelZoom={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {customIcon && (
                <Marker position={position} icon={customIcon}>
                    <Popup className="custom-popup">
                        <div className="text-center p-2">
                            <h3 className="font-bold text-[#1A1A1A] text-sm">Luxe AI Real Estate</h3>
                            <p className="text-[#89726B] text-xs">123 Luxury Avenue, New York, NY 10001</p>
                            <p className="text-[#89726B] text-xs mt-1">
                                <span className="font-semibold">Open: </span>Mon-Fri 9AM-8PM
                            </p>
                        </div>
                    </Popup>
                </Marker>
            )}
        </MapContainer>
    );
};

export default ContactMap;