export interface PastEventPainting {
  id: string
  slotLabel: string
  title: string
  year: string
  /**
   * Drop an image path (e.g. "/assets/past-2025.jpg") or external URL here
   * to dynamically populate this framed portrait inside the 3D medieval alley.
   * Leave as null to keep the frame as a blank stretched museum canvas.
   */
  imageUrl: string | null
  side: "left" | "right"
  z: number
}

export const PAST_EVENT_PAINTINGS: PastEventPainting[] = [
  {
    id: "glimpse-01",
    slotLabel: "Frame 01",
    title: "Pro-Nite Stage Glimpse",
    year: "2025",
    imageUrl: '/images/1.jpg',
    side: "left",
    z: -7.5,
  },
  {
    id: "glimpse-02",
    slotLabel: "Frame 02",
    title: "Robotics Arena Portrait",
    year: "2025",
    imageUrl: '/images/2.jpg',
    side: "right",
    z: -10.5,
  },
  {
    id: "glimpse-03",
    slotLabel: "Frame 03",
    title: "Hackathon Midnight",
    year: "2024",
    imageUrl: '/images/3.jpg',
    side: "left",
    z: -14.5,
  },
  {
    id: "glimpse-04",
    slotLabel: "Frame 04",
    title: "Classical Courtyard Ensemble",
    year: "2024",
    imageUrl: '/images/4.jpg',
    side: "right",
    z: -18.5,
  },
  {
    id: "glimpse-05",
    slotLabel: "Frame 05",
    title: "Design & Film Showcase",
    year: "2023",
    imageUrl: "/images/5.jpg",
    side: "left",
    z: -22.5,
  },
  {
    id: "glimpse-06",
    slotLabel: "Frame 06",
    title: "Closing Fireworks",
    year: "2026",
    imageUrl: '/images/6.jpg',
    side: "right",
    z: -26.5,
  },
]
