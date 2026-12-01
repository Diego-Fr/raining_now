import styles from "./TopRight.module.scss"
import { FaChartBar,FaLayerGroup } from "react-icons/fa";
import { FaMap } from "react-icons/fa6";
import {useDispatch, useSelector} from 'react-redux'
import { setShow } from "@store/sideMenuSlice";
import {setShow as setShowLayersControl} from '@store/layersControlSlice'
import { useEffect, useRef, useState } from "react";
import baseLayers from "../../map/baseLayers";


const TopRight = _ =>{
    const dispatch = useDispatch()
    const {show} = useSelector(state => state.layerscontrol)
    const map = useSelector(state => state.map.map)
    const showLayersControlRef = useRef(false)
    const baseLayerRef = useRef(null)

    const [showBaseLayers, setShowBaseLayers] = useState(false)
    const [activeBaseLayerId, setActiveBaseLayerId] = useState(baseLayers[0].id)


    const [items, setItems] = useState({
        filter: {id: 'filter', label: 'Gráficos', icon: <FaChartBar />, onclick: sidemenuClick, active: false},
        layers: {id: 'layers', label: 'Camadas Auxiliares', icon: <FaLayerGroup />, onclick: layersClick, active:false},
        basemap: {id: 'basemap', label: 'Tipo de Mapa', icon: <FaMap />, onclick: _=>setShowBaseLayers(state=>!state), active:false},
    })

    function sidemenuClick(){
        dispatch(setShow(true))
    }


    function layersClick(){
        // showLayersControlRef.current = !showLayersControlRef.current
        dispatch(setShowLayersControl(state=>!state))
    }

    useEffect(_=>{
        setItems(state =>({
            ...state, layers: {...state.layers, active: show}
        }))
    },[show])

    useEffect(_=>{
        setItems(state =>({
            ...state, basemap: {...state.basemap, active: showBaseLayers}
        }))
    },[showBaseLayers])

    //cria a camada base padrão assim que o mapa existir (equivalente ao que antes era criado direto no Map.jsx).
    //bringToBack() garante que ela fique sempre atrás das demais camadas (limite estadual, subugrhi, radar...),
    //já que agora ela é adicionada de forma assíncrona e pode entrar depois de alguma dessas no mesmo pane
    useEffect(_=>{
        if(!map || baseLayerRef.current) return;

        baseLayerRef.current = baseLayers[0].create().addTo(map)
        baseLayerRef.current.bringToBack()
    }, [map])

    const selectBaseLayer = id =>{
        setShowBaseLayers(false)

        if(!map || id === activeBaseLayerId) return;

        const layerDef = baseLayers.find(x=> x.id === id)
        if(!layerDef) return;

        const newLayer = layerDef.create().addTo(map)
        newLayer.bringToBack()

        if(baseLayerRef.current){
            map.removeLayer(baseLayerRef.current)
        }

        baseLayerRef.current = newLayer
        setActiveBaseLayerId(id)
    }

    return (
        <div className={styles.container}>
            <div className={styles.itemsWrapper}>
                {Object.values(items).map(item=>
                    <div
                        onClick={item.onclick}
                        className={`${styles.item} ${item.active ? styles.active : ''}`}
                        key={item.id}
                        title={item.label}
                        >
                            {item.icon}
                    </div> )}

                {showBaseLayers &&
                    <div className={styles.baseLayerOptions}>
                        {baseLayers.map(layer=>
                            <div
                                key={layer.id}
                                className={`${styles.baseLayerOption} ${layer.id === activeBaseLayerId ? styles.active : ''}`}
                                onClick={_=> selectBaseLayer(layer.id)}
                                title={layer.label}>
                                <div className={styles.swatch} style={{background: layer.swatch}}></div>
                                <div className={styles.label}>{layer.label}</div>
                            </div>
                        )}
                    </div>
                }
            </div>

        </div>
    )
}

export default TopRight