function SeeMoreButton({ onClick }: { onClick: () => void }) {
    return (
        <button type="button" className="block mx-auto bg-arb-blue text-[#fff] py-3 px-5 rounded-3xl hover:bg-arb-blue-hover cursor-pointer" onClick={onClick}>
            See More
        </button>
    );
}

export default SeeMoreButton;
