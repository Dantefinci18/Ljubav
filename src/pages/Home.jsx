import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { tomarScrollHome } from "../utils/scrollHome";
import { NAVIDAD_ACTIVA } from "../data/temporada";
import { aplicarHead, headDeRuta, rutaPorPath } from "../seo/seo";
import Hero from "../components/Hero";
import Contacto from "../components/Contacto";
import Historia from "../components/Historia";
import Productos from "../components/Productos";
import DiaDelNinio from "../components/DiaDelNinio";
import Navidad from "../components/Navidad";
import WhatsAppButton from "../components/WhatsAppButton"

function Home(){
    const navigationType = useNavigationType();
    const { hash } = useLocation();

    useLayoutEffect(() => {
        const guardado = tomarScrollHome();

        if (navigationType === "POP" && guardado !== null) {
            window.scrollTo({ top: guardado, behavior: "instant" });
        } else if (hash) {
            document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
        } else {
            window.scrollTo({ top: 0, behavior: "instant" });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        aplicarHead(headDeRuta(rutaPorPath("/")));
    }, []);

    return (
        <>
            <Hero />
            {NAVIDAD_ACTIVA && <Navidad />}
            <Productos />
            <Historia />
            <Contacto />
            <WhatsAppButton />
        </>
    );
};
export default Home;