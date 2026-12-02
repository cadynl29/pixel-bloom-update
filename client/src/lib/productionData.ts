import { Camera, Video } from "lucide-react";

export interface ProductionPackage {
  id: string;
  name: string;
  price: number;
  currency: string;
  duration: string;
  description: string;
  features: string[];
  recommended?: boolean;
  category?: string;
}

export interface ProductionService {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  color: string;
  bgColor: string;
  heroImage: string;
  gallery: string[];
  process: {
    title: string;
    description: string;
  }[];
  packages: ProductionPackage[];
}

export const productionServices: Record<string, ProductionService> = {
  photography: {
    id: "photography",
    title: "Photography",
    subtitle: "Editorial & Product",
    description: "Capture your brand's essence with high-end editorial and product photography. Our studio is equipped with state-of-the-art lighting and backdrops to bring your vision to life.",
    icon: Camera,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    heroImage: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1496096265110-f83ad7f96608?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop"
    ],
    process: [
      {
        title: "Concept & Moodboard",
        description: "We start by understanding your brand identity and creating a visual direction."
      },
      {
        title: "Production & Shoot",
        description: "Our team handles everything from lighting setup to art direction on the day of the shoot."
      },
      {
        title: "Retouching & Delivery",
        description: "High-end retouching to ensure every image is polished and ready for campaign use."
      }
    ],
    packages: [
      {
        id: "photo-starter",
        name: "Starter Session",
        price: 4990,
        currency: "₵",
        duration: "2 Hours",
        description: "Perfect for social media content and headshots.",
        features: ["2 Hour Studio Time", "10 Retouched Images", "Online Gallery", "1 Outfit Change"],
        category: "Photography"
      },
      {
        id: "photo-pro",
        name: "Brand Campaign",
        price: 12990,
        currency: "₵",
        duration: "Half Day",
        description: "Comprehensive shoot for website and ad campaigns.",
        features: ["4 Hour Studio Time", "30 Retouched Images", "Art Direction", "3 Outfit Changes", "Makeup Artist Included"],
        recommended: true,
        category: "Photography"
      },
      {
        id: "photo-enterprise",
        name: "Full Production",
        price: 24990,
        currency: "₵",
        duration: "Full Day",
        description: "Complete visual overhaul for major product launches.",
        features: ["8 Hour Studio Time", "Unlimited Selects", "Full Creative Team", "Stylist & MUA", "Lunch Provided"],
        category: "Photography"
      }
    ]
  },
  videography: {
    id: "videography",
    title: "Videography",
    subtitle: "Commercial & Social",
    description: "Tell your story through cinematic commercials, social content, and brand films. We specialize in high-impact visuals that drive engagement.",
    icon: Video,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    heroImage: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44c?w=800&h=600&fit=crop"
    ],
    process: [
      {
        title: "Script & Storyboard",
        description: "We craft a compelling narrative and plan every shot before the camera rolls."
      },
      {
        title: "Filming",
        description: "Using cinema-grade cameras and lighting to capture stunning 4K footage."
      },
      {
        title: "Editing & Color",
        description: "Professional editing, color grading, and sound mixing for a broadcast-ready result."
      }
    ],
    packages: [
      {
        id: "video-social",
        name: "Social Reels",
        price: 7990,
        currency: "₵",
        duration: "3 Hours",
        description: "Engaging short-form content for Instagram and TikTok.",
        features: ["3 Hour Shoot", "5 Edited Reels (15-30s)", "Vertical Format", "Licensed Music"],
        category: "Videography"
      },
      {
        id: "video-brand",
        name: "Brand Film",
        price: 19990,
        currency: "₵",
        duration: "Full Day",
        description: "A cinematic overview of your brand or product.",
        features: ["8 Hour Shoot", "1 Main Film (2-3 mins)", "3 Social Cutdowns", "Drone Footage", "Professional Voiceover"],
        recommended: true,
        category: "Videography"
      },
      {
        id: "video-commercial",
        name: "TV Commercial",
        price: 49990,
        currency: "₵",
        duration: "2 Days",
        description: "Broadcast-quality commercial production.",
        features: ["2 Day Shoot", "Full Cast & Crew", "Scriptwriting", "Custom Score", "Broadcast Rights"],
        category: "Videography"
      }
    ]
  },
};
