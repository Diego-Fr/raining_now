import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './Draggable.module.scss'
import {useSelector} from 'react-redux'

const Draggable = ({containerRef, onMove, text}) =>{

    const itemRef = useRef()
    const textRef = useRef()
    const [textWidth, setTextWidth] = useState(0)
    const [position, setPosition] = useState({
        left:0
    })

    const positionRef = useRef(position)
    const internalUpdateRef = useRef(false)

    const [followOptions, setFollow] = useState({
        active: false
    })

    const timelineOptions = useSelector(state=>state.timeline)


    const mouseDown = () =>{
        setFollow(state=>({
            ...state,
            active: true
        }))
    }

    const mouseUp = () =>{
        setFollow(state=>({
            ...state,
            active: false
        }))
    }
    
    //move a bolinha pra posição de um clientX (usado tanto pelo mouse quanto pelo toque)
    const moveToClientX = (clientX) =>{

        let bounds = containerRef.current.getBoundingClientRect()
        let itemBounds = itemRef.current.getBoundingClientRect()

        let newLeft = clientX - bounds.left - (itemBounds.width / 2)

        let step = bounds.width / (timelineOptions.items.length - 1)
        newLeft = newLeft < 0 ? 0 : newLeft > bounds.width ? bounds.width : newLeft

        // if(Math.abs(newLeft % step) <= (step*0.2) && newLeft != positionRef.current.left){
        if(newLeft != positionRef.current.left){
            internalUpdateRef.current = true
            setPosition(state=>({
                ...state,
                left: newLeft,

            }))

            positionRef.current.left = newLeft
        }

    }

    //mouse move event
    const mouseMove = (e) =>{
        moveToClientX(e.clientX)
    }

    //touch move event - mousemove não dispara durante um toque, por isso precisa do equivalente próprio
    const touchMove = (e) =>{
        let touch = e.touches[0]
        if(!touch) return;

        e.preventDefault() //evita o mapa/página rolar junto enquanto arrasta a bolinha

        moveToClientX(touch.clientX)
    }

    const getBounds = el =>{
        return el.getBoundingClientRect()
    }

    //remede o rótulo da data sempre que o texto mudar (o tamanho varia pouco, mas confere a cada troca de quadro)
    useLayoutEffect(_=>{
        if(textRef.current){
            setTextWidth(textRef.current.offsetWidth)
        }
    },[text])

    //desloca o rótulo pra dentro perto das bordas da régua, pra ele nunca ultrapassar o limite da timeline/tela
    //(antes disso, perto do início/fim o texto "estourava" pra fora e chegava a crescer a página inteira)
    let textShift = 0
    if(containerRef.current && textWidth){
        const bounds = containerRef.current.getBoundingClientRect()
        const half = textWidth / 2
        const clampedCenter = Math.min(Math.max(position.left, half), bounds.width - half)
        textShift = clampedCenter - position.left
    }

    //quando a position do handler for alterada
    useEffect(_=>{
        let bounds = getBounds(containerRef.current)
        
        //verificando tbm se a alteração da posição foi interna ou externa
        onMove && internalUpdateRef.current ?
            onMove({...position, total:bounds.width}) 
            : null

    },[position])

    //quando alterar o current index por outras vias, como play automático
    useEffect(_=>{
        let bounds = containerRef.current.getBoundingClientRect()

        let step = bounds.width / (timelineOptions.items.length - 1)

        let left = step * timelineOptions.showingIndex
        internalUpdateRef.current = false
        
        setPosition(state=>({
            ...state,
            left: left,
        }))        
        
    },[timelineOptions.showingIndex])

    useEffect(_=>{
        
        if(timelineOptions.items.length > 0 && containerRef.current){
            
            let width = getBounds(containerRef.current).width
            let step = width / timelineOptions.items.length
            let current = parseInt(step * timelineOptions.showingIndex)
            // console.log(current);
            
            // setPosition(state=>({
            //     ...state,
            //     left: current
            // }))
        }
    },[timelineOptions.showingIndex])

    

    useEffect(_=>{
        if(followOptions.active){
            window.addEventListener('mousemove', mouseMove)
            window.addEventListener('mouseup', mouseUp);
            //passive:false pra poder dar preventDefault no touchmove (senão o navegador rola a página/mapa junto)
            window.addEventListener('touchmove', touchMove, {passive: false})
            window.addEventListener('touchend', mouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', mouseMove);
            window.removeEventListener('mouseup', mouseUp);
            window.removeEventListener('touchmove', touchMove);
            window.removeEventListener('touchend', mouseUp);
        };
    }, [followOptions])

    

    return (
        <div style={{...position}} className={styles.dragWrapper}>
            <div className={styles.text} ref={textRef} style={{transform: `translate(calc(-50% + ${textShift}px), -100%)`}}>{text}</div>
            <div ref={itemRef} className={styles.container} onMouseDown={mouseDown} onMouseUp={mouseUp} onTouchStart={mouseDown} onTouchEnd={mouseUp}></div>
        </div>
    )
}

export default Draggable