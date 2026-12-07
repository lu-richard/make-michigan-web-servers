import type { EquipmentCardData } from "../types/types";
import type { PinnedEquipment } from "../types/api";
// import styles from '../styles/equipmentCard.module.css';
import supabase from "../lib/supabase";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import { apiPost, apiDelete } from "@/lib/api";
import { useAppContext } from "@/context/AppContext";
import labels from "@/constants/labels";

function EquipmentCard({ equipmentCard, initIsPinned }: { equipmentCard: EquipmentCardData, initIsPinned: boolean }) {
    const equipmentDetailPath = `/equipment-detail/${equipmentCard["equipment_id"]}`;
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [isPinned, setIsPinned] = useState(initIsPinned);
    const [isInFlight, setIsInFlight] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const { profile } = useAppContext();
    
    const pinEquipment = async () => {
        try {
            setErrorMessage(null);
            setIsInFlight(true);

            if (!isPinned) {
                const response = await apiPost<PinnedEquipment>('/pinned-equipment/', {
                    user_id: profile!.user_id,
                    equipment_id: equipmentCard.equipment_id
                });

                console.log(response);
            }
            else {
                const response = await apiDelete(`/profiles/${profile!.user_id}/pinned-equipment/${equipmentCard.equipment_id}/`);
                console.log(response);
            }
            
            setIsPinned((p) => !p);
        }
        catch (e) {
            setErrorMessage("Couldn't wishlist, try again");
            console.error((e as Error).message);
        }
        finally {
            setIsInFlight(false);
        }
    };

    useEffect(() => {
        if (equipmentCard["manufacturer_image_urls"] && equipmentCard["manufacturer_image_urls"].length > 0) {
            const { data } = supabase
                .storage
                .from('equipment-model-photos')
                .getPublicUrl(equipmentCard["manufacturer_image_urls"][0]);
            
            setCoverImage(data.publicUrl);
        }
    }, []);

    return (
        <div className="relative flex flex-col bg-main-bg drop-shadow-xl/10 border border-neutral-300 rounded-2xl text-text">
            <button className="absolute right-4 top-3" onClick={() => {
                    if (!isInFlight) {
                        pinEquipment();
                    }
                }
            }>
                {isPinned ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                <p className="text-xs">{isPinned ? "Unpin" : "Pin"}</p>
                {errorMessage && <span role="alert" className="absolute top-full right-0 mt-1 z-10 whitespace-nowrap pointer-events-none px-2 py-1 rounded-md bg-white shadow font-normal text-red text-xs">{errorMessage}</span>}
            </button>
            <Link to={equipmentDetailPath} className="p-12">
                {coverImage && <img src={coverImage} />}
                <h1 className="text-2xl mt-4 font-medium">{equipmentCard["equipment_type"]}</h1>
                <h2 className="italic text-lg">{equipmentCard["equipment_model_name"]}</h2>
                <div className="mt-4">
                    <p>{equipmentCard.building}</p>
                    <p>{equipmentCard.rooms?.map((room, index) => <span key={room}>{room}{index < equipmentCard.rooms!.length - 1 && ', '}</span>)}</p>
                </div>
                <p className="mt-6 underline">Functions</p>
                <p>{equipmentCard.capabilities?.map((capability, index) => <span key={index}>{labels[capability as keyof typeof labels] ?? capability}{index < equipmentCard.capabilities!.length - 1 && ', '}</span>)}</p>
            </Link>
        </div>
    );
}

export default EquipmentCard;