import CoverImage from '../assets/jpgs/makerspace.jpeg';
import FindMakerspaceImage from '../assets/jpgs/find_makerspace.jpg';
import FindEquipmentImage from '../assets/jpgs/find_equipment.jpeg';
// import styles from '../styles/home.module.css';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div className="relative px-4 md:px-16 py-12 md:py-32">
            <div className="absolute w-full opacity-15 top-0 left-0 h-1/2 overflow-hidden">
                <img src={CoverImage} className="w-full h-full object-cover" />
            </div>
            <div className="relative mb-16 md:mb-56 max-w-6xl mx-auto z-5">
                <h1 className="text-4xl md:text-7xl">Welcome to<br /><span className="text-5xl md:text-8xl font-bold text-navy-blue">MAKE MICHIGAN!</span></h1>
                <ul className="text-lg md:text-[1.35rem] font-semibold pl-5 list-disc">
                    <li className="mt-10 mb-3">Explore every publicly-available U-M makerspace</li>
                    <li className="my-3">See guided training pathways to know exactly what’s needed for access</li>
                    <li className="my-3">Receive real-time support from a custom U-M Maizey AI assistant</li>
                    {/* <li className="my-3">Track your certifications through a personal dashboard</li>
                    <li className="my-3">Receive real-time support from a custom U-M Maizey AI assistant</li>
                    <li className="my-3">Report issues such as broken tools or missing supplies</li>
                    <li className="my-3">Contribute to safer, more confident maker communities</li> */}
                </ul>
            </div>
            <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-0">
                <Link to='makerspaces' className="rounded-2xl border md:mx-12 bg-main-bg drop-shadow-xl/20 text-center">
                    <h3 className="text-2xl font-medium py-6">Find a Facility</h3>
                    <img src={FindMakerspaceImage} className="w-[85vw] md:w-[30vw] rounded-b-2xl" />
                </Link>
                <Link to='equipment' className="rounded-2xl border md:mx-12 bg-main-bg drop-shadow-xl/20 text-center">
                    <h3 className="text-2xl font-medium py-6">Find Equipment</h3>
                    <img src={FindEquipmentImage} className="w-[85vw] md:w-[30vw] rounded-b-2xl" />
                </Link>
            </div>
        </div>
    );
}

export default Home;