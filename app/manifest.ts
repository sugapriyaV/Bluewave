import type {MetadataRoute} from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {name: "Blue Waves Villas And Resorts", short_name: "Blue Waves", description: "Private pool beach villas and rooms on ECR, Chennai.", start_url: "/", display: "standalone", background_color: "#FFFFFF", theme_color: "#1570EF", icons: [{src: "/logo.jpg", sizes: "any", type: "image/jpeg"}]};
}
