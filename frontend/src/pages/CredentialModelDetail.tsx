import { Link, useParams, useOutletContext } from "react-router-dom";
import { useState, useEffect } from "react";
import Loading from "./Loading";
import type { CredentialModel, EquipmentLink, MakerspaceCardData, SkillTreeContext, WishlistedCredentialModel } from "../types/types";
import { apiGet, apiGetOrNull, apiGetList, apiPost, apiDelete } from "../lib/api";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import { useAppContext } from "@/context/AppContext";
import DescriptionText from "@/components/DescriptionText";

const useCredentialModelDetailData = () => {
    const { makerspaceId, credModelId } = useParams();
    const [unlockedEquipment, setUnlockedEquipment] = useState<EquipmentLink[]>([]);
    const [credentialModel, setCredentialModel] = useState<CredentialModel | null>(null);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [loading, setLoading] = useState(true);
    const { selectedMakerspace, setSelectedMakerspace, prereqMap } = useOutletContext<SkillTreeContext>();
    const { profile } = useAppContext();

    useEffect(() => {
        const fetchSelectedMakerspace = async () => {
            try {
                const data = await apiGet<MakerspaceCardData>(`/view-makerspace-cards/${makerspaceId!}`);
                setSelectedMakerspace(data);
            }
            catch (e) {
                console.error((e as Error).message);
            }
        }

        const fetchCredentialModelDetailData = async () => {
            try {
                const [credModelData, unlockEqData, initIsWishlisted] = await Promise.all([
                    apiGet<CredentialModel>(`/credential-models/${credModelId!}/`),
                    apiGetList<EquipmentLink>('/equipment/', { credential_model_id: credModelId! }),
                    apiGetOrNull<WishlistedCredentialModel>(`/profiles/${profile!.user_id}/wishlisted-credential-models/${credModelId}/`)
                ]);

                setCredentialModel(credModelData);
                setUnlockedEquipment(unlockEqData);
                setIsWishlisted(initIsWishlisted === null ? false : true);
            }
            catch (e) {
                console.error((e as Error).message);
            }
            finally {
                setLoading(false);
            }
        };
        
        if (!selectedMakerspace) {
            fetchSelectedMakerspace();
        }

        fetchCredentialModelDetailData();
    }, []);

    return { credentialModel, unlockedEquipment, selectedMakerspace, prereqMap, isWishlisted, setIsWishlisted, profile, loading };
};

function CredentialModelDetail() {
    const [isInFlight, setIsInFlight] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const { credentialModel, unlockedEquipment, selectedMakerspace, prereqMap, isWishlisted, setIsWishlisted, profile, loading } = useCredentialModelDetailData();

    const wishlistCredentialModel = async () => {
        try {
            setErrorMessage(null);
            setIsInFlight(true);

            if (!isWishlisted) {
                const response = await apiPost('/wishlisted-credential-models/', {
                    user_id: profile!.user_id,
                    credential_model_id: credentialModel!.credential_model_id,
                    makerspace_id: selectedMakerspace!.makerspace_id
                });

                console.log(response);
            }
            else {
                const response = await apiDelete(`/profiles/${profile!.user_id}/wishlisted-credential-models/${credentialModel!.credential_model_id}/`);
                console.log(response);
            }
            
            setIsWishlisted((p) => !p);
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
                loading || !selectedMakerspace ? <div className="h-[80vh]"><Loading /></div> :
                credentialModel ?
                <div className="relative w-full h-full">
                    <button className="absolute right-4 md:right-12 top-6 text-white" onClick={() => {
                            if (!isInFlight) {
                                wishlistCredentialModel();
                            }
                        }
                    }>
                        {isWishlisted ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                        <p className="text-sm">{isWishlisted ? "Un-Wishlist" : "Wishlist"}</p>
                        {errorMessage && <span role="alert" className="absolute top-full right-0 mt-1 z-10 whitespace-nowrap pointer-events-none px-2 py-1 rounded-md bg-white shadow font-normal text-red text-sm">{errorMessage}</span>}
                    </button>
                    <Link to="/dashboard/trainings" className="absolute top-5 left-5 text-[#fff]">
                        <ArrowBackIosIcon />
                    </Link>
                    <div className="bg-arb-blue pt-14 pb-10 md:py-16 px-6 md:pl-24 md:pr-32 text-[#fff]">
                        <div className="flex flex-col md:flex-row gap-2 justify-between md:items-center mb-3">
                            <h1 className="text-3xl font-semibold max-w-130">{credentialModel["credential_model_name"]}</h1>
                            <div>
                                <h3 className="text-xl font-semibold">Prerequisites:</h3>
                                {
                                    prereqMap?.[credentialModel["credential_model_id"]]?.prerequisite_models ?
                                    <>
                                        {
                                            prereqMap[credentialModel["credential_model_id"]].prerequisite_models.map((prereqModel) =>
                                                <Link to={`/dashboard/trainings/training-detail/${prereqModel["credential_model_id"]}`} className="flex items-center text-xl" key={prereqModel["credential_model_id"]}>
                                                    <p className="max-w-90">{prereqModel["credential_model_name"]}</p>
                                                    <ArrowForwardIcon />
                                                </Link>
                                            )
                                        }
                                    </>:
                                    <p className="text-xl">None</p>
                                }
                            </div>
                        </div>
                        <Link to={`/makerspace-detail/${selectedMakerspace!["makerspace_id"]}`} className="text-xl font-semibold flex justify-center items-center gap-1 w-fit">
                            <h3>{selectedMakerspace!["makerspace_name"]}</h3>
                            <ArrowForwardIcon />
                        </Link>
                        <h4 className="text-xl">{selectedMakerspace!.building}</h4>
                        <p className="text-lg font-light">{selectedMakerspace!.rooms?.map((room, index) => <span key={room}>{room}{index < selectedMakerspace!.rooms!.length - 1 && ', '}</span>)}</p>
                    </div>
                    <div className="py-10 md:py-16 px-6 md:pl-24 md:pr-32 flex flex-col md:flex-row justify-center gap-10 md:gap-20">
                        <section className="flex-2">
                            <h3 className="text-xl text-navy-blue font-semibold">Description:</h3>
                            <DescriptionText text={credentialModel.description} className="text-xl" />
                        </section>
                        <section className="flex-1">
                            <h3 className="text-xl text-navy-blue font-semibold">Equipment Unlocked:</h3>
                            {
                                unlockedEquipment.map(
                                    (equipment) =>
                                    <Link to={`/equipment-detail/${equipment["equipment_id"]}`} key={equipment["equipment_id"]} className="text-xl flex justify-center items-center w-fit my-2 gap-1">
                                        <p className="font-medium">{equipment["equipment_name"]}</p>
                                        <ArrowForwardIcon />
                                    </Link>
                                )
                            }
                        </section>
                    </div>
                </div> :
                <p>The page you are looking for does not exist.</p>
            }
        </>
    );
}

export default CredentialModelDetail;