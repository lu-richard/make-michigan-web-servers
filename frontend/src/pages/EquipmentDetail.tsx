import { Link, useParams } from "react-router-dom";
import type { EquipmentDetailData, PinnedEquipment } from "../types/types";
import { useState, useEffect } from "react";
import { apiGet, apiGetOrNull, apiPost, apiDelete } from "../lib/api";
import supabase from "../lib/supabase";
import Loading from "./Loading";
// import styles from '../styles/equipmentDetail.module.css';
import labels from "../constants/labels";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import { useAppContext } from "@/context/AppContext";

const useEquipmentDetailData = () => {
    const { id } = useParams();
    const [equipment, setEquipment] = useState<EquipmentDetailData | null>(null);
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [isPinned, setIsPinned] = useState(false);
    const [loading, setLoading] = useState(true);
    const { profile } = useAppContext();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [eq, initIsPinned] = await Promise.all([
                    apiGet<EquipmentDetailData>(`/view-equipment-detail-pages/${id}`),
                    apiGetOrNull<PinnedEquipment>(`/profiles/${profile!.user_id}/pinned-equipment/${id}/`)
                ]);

                setEquipment(eq);
                setIsPinned(initIsPinned === null ? false : true);

                if (eq?.manufacturer_image_urls?.length) {
                    const { data: image } = supabase
                        .storage
                        .from('equipment-model-photos')
                        .getPublicUrl(eq["manufacturer_image_urls"][0]);
                    
                    setCoverImage(image.publicUrl);
                }
            }
            catch (e) {
                console.error((e as Error).message);
            }
            finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return { equipment, coverImage, isPinned, setIsPinned, profile, loading };
};

function EquipmentDetail() {
    const [isInFlight, setIsInFlight] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const { equipment, coverImage, isPinned, setIsPinned, profile, loading } = useEquipmentDetailData();

    const pinEquipment = async () => {
        try {
            setErrorMessage(null);
            setIsInFlight(true);

            if (!isPinned) {
                const response = await apiPost('/pinned-equipment/', {
                    user_id: profile!.user_id,
                    equipment_id: equipment!.equipment_id
                });

                console.log(response);
            }
            else {
                const response = await apiDelete(`/profiles/${profile!.user_id}/pinned-equipment/${equipment!.equipment_id}/`);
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

    return (
        <>
            {
                loading ? <div className="h-[80vh]"><Loading /></div> :
                equipment ?
                <>
                    <div className="py-8 md:py-12 px-4 md:px-16 bg-arb-blue text-[#fff] font-light">
                        {/* Centered content block. Left column gets twice the width of the right. On phones the pin sits in the top-right
                            corner (pr-14 keeps text clear of it); on desktop it sits beside the right column. */}
                        <div className="relative max-w-5xl mx-auto pr-14 md:pr-0 flex flex-col md:flex-row gap-6 md:gap-8">
                        <div className="md:flex-[2] min-w-0">
                            <h1 className="text-3xl md:text-4xl font-semibold">{equipment["equipment_type"]}<span className="block md:inline md:ml-6 italic font-light text-2xl">{equipment["equipment_model_name"]}</span></h1>
                            <section className="mt-4">
                                <Link to={`/makerspace-detail/${equipment["makerspace_id"]}`} className="flex justify-center items-center gap-1 font-medium text-xl w-fit">
                                    <p>{equipment["makerspace_name"]}</p>
                                    <ArrowForwardIcon />
                                </Link>
                                <p className="text-lg">{equipment.building}</p>
                                <p className="text-lg">{equipment.rooms?.map((room, index) => <span key={room}>{room}{index < equipment.rooms!.length - 1 && ', '}</span>)}</p>
                            </section>
                        </div>
                        <div className="md:flex-1 min-w-0 flex gap-6">
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xl font-medium underline">Functions</h4>
                                <p className="text-lg">{equipment.capabilities?.map((capability, index) => <span key={index}>{labels[capability as keyof typeof labels] ?? capability}{index < equipment.capabilities!.length - 1 && ', '}</span>)}</p>
                                <h4 className="text-xl font-medium mt-8">Necessary Credential:</h4>
                                {
                                    equipment["credential_model_id"] ?
                                    <Link to={`/dashboard/trainings/training-detail/${equipment["makerspace_id"]}/${equipment["credential_model_id"]}`} className="flex justify-center items-center gap-1 text-lg w-fit">
                                        <p>{equipment["credential_model_name"]}</p>
                                        <ArrowForwardIcon />
                                    </Link> :
                                    <p className="text-lg">Contact makerspace staff for training requirements</p>
                                }
                            </div>
                            <button className="absolute top-0 right-0 md:relative shrink-0 self-start flex flex-col items-center text-white" onClick={() => {
                                    if (!isInFlight) {
                                        pinEquipment();
                                    }
                                }
                            }>
                                {isPinned ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                                <p className="text-sm">{isPinned ? "Unpin" : "Pin"}</p>
                                {errorMessage && <span role="alert" className="absolute top-full right-0 mt-1 z-10 whitespace-nowrap pointer-events-none px-2 py-1 rounded-md bg-white shadow font-normal text-red text-sm">{errorMessage}</span>}
                            </button>
                        </div>
                        </div>
                    </div>
                    <div className="py-8 md:py-12 px-4 md:px-16 flex flex-col md:flex-row gap-8 md:gap-0">
                        {coverImage && <div className="block mx-auto w-full md:w-1/2 md:px-36 self-start"><img src={coverImage} className="w-full" /></div>}
                        <section className="text-xl md:ml-8 w-full md:w-1/2">
                            <section className="mb-12">
                                <p><span className="font-medium">Current Status:</span> {equipment["equipment_status"] || "N/A"}</p>
                                {
                                    equipment.materials && equipment.materials.length > 0 &&
                                    <p className="mt-4"><span className="font-medium">Accepted Materials:</span>{equipment.materials.join(', ')}</p>
                                }
                                {
                                    typeof equipment["equipment_specific_specs"] === "object" && equipment["equipment_specific_specs"] && Object.entries(equipment["equipment_specific_specs"]).map(([key, value]) => <p key={key} className="mt-4"><span className="font-medium">{labels[key as keyof typeof labels] || key}:</span> {value as string}</p>)
                                }
                                {equipment.notes && <p className="mt-4">{equipment.notes}</p>}
                            </section>
                            <section className="mb-12">
                                <h2 className="font-medium underline mb-2">Specifications</h2>
                                <p><span className="font-medium">Model:</span> {equipment.model}</p>
                                <p><span className="font-medium">Make:</span> {equipment.make}</p>
                                <p><span className="font-medium">CNC:</span> {equipment["is_cnc"] ? "Yes" : "No"}</p>
                                {
                                    typeof equipment["equipment_model_specific_specs"] === "object" &&
                                    equipment["equipment_model_specific_specs"] &&
                                    Object.entries(equipment["equipment_model_specific_specs"]).map(([key, value], index) => typeof value === "string" && <p key={index}><span className="font-medium">{labels[key as keyof typeof labels] || key}:</span> {value}</p>)
                                }
                            </section>
                        </section>
                    </div>
                </> :
                <p>The page you are looking for does not exist.</p>
            }
        </>
    );
}

export default EquipmentDetail;