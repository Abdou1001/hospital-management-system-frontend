import React from "react";

const HeaderSection = ({text} : {text : string}) => {
    return <p className="mb-4 mt-1 text-2xl font-bold sm:mb-6 sm:text-4xl">
        {text}
    </p>;
};

export default HeaderSection;
