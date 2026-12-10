"use client";
import Crud from "@/components/admin/Crud";
export default function Media(){return <><h1 className="mb-8 font-serif text-4xl">Media</h1>
<Crud table="hero_banners" title="Home hero banners" folder="hero" fields={[{k:"title",label:"Title",t:"text"},{k:"subtitle",label:"Subtitle",t:"text"},{k:"image",label:"Banner image",t:"image"},{k:"sort",label:"Order",t:"number"}]}/>
<Crud table="stories" title="Videos under the search bar" folder="stories" fields={[{k:"title",label:"Name",t:"text"},{k:"thumbnail",label:"Round thumbnail",t:"image"},{k:"video",label:"Video (MP4)",t:"video"},{k:"sort",label:"Order",t:"number"}]}/></>}
