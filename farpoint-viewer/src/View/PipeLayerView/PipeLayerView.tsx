import cn from 'classnames'
import { lib } from 'crypto-js'
import { color } from 'html2canvas/dist/types/css/types/color'
import { useEffect, useState, useMemo } from 'react'
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil'
import { useDebouncedEffect } from '../../hooks/useDebouncedEffect'
import { StatusStore } from '../../Store/statusStore'
import ThemeStore from '../../Store/ThemeStore'
import * as icons from './icons'
import './PipeLayerView.css'

interface PipeLayerProps {
    entityPainter: any
}

// let originalval = {} as any


// type toStringOfKey = {
//     [key: string]: any
// }

// const Highlight: toStringOfKey = {
//     blue: { rgb: { r: 0, g: 0, b: 255 }, index: 5 },
//     red: { rgb: { r: 255, g: 0, b: 0 }, index: 1 },
//     green: { rgb: { r: 0, g: 255, b: 0 }, index: 3 },
//     pink: { rgb: { r: 251, g: 72, b: 196 }, index: 6 },
//     orange: { rgb: { r: 255, g: 168, b: 54 }, index: 30 },
//     brown: { rgb: { r: 101, g: 67, b: 33 }, index: 12 },
// }


export function PipeLayer({ entityPainter }: PipeLayerProps) {
    const [option, setOption] = useState<Option>(
        JSON.parse(localStorage.getItem('option') || 'null') || {
            lineWidth: 50,
            isOriginalMode: true,
            highlightColor: { rgb: { r: 0, g: 0, b: 255 }, index: 5 },
        }
    )
    const [isChangeOption, setIsChangeOption] = useState<boolean>(false)
    const [wait, setWait] = useState<boolean>(false)
    const setIsShowPipeLayer = useSetRecoilState<boolean>(StatusStore.isShowPipeLayer)
    const [fold, setFold] = useState<boolean>(false)

    const isShowPipeLayer = useRecoilValue(StatusStore.isShowPipeLayer)
    const theme = useRecoilValue(ThemeStore.theme)

    const [colorElements, setColorElements] = useRecoilState(ThemeStore.colorElements)

    const [layerIds, setLayerIds] = useRecoilState<any[]>(StatusStore.layerIds)
    const [isEditLayer, setIsEditLayer] = useState<boolean>(false)
    const pipelayerIds: Array<any> = []
    const [all, setAll] = useState<any>({
        color : true,
        visible : true
    })
    const [originalval, setOriginalval] = useState<any>({})

    // 변경사항 감지는 localStorage와 state 값 비교를 통해 판단하며 debounce 기법을 사용한다
    useDebouncedEffect(
        () => {
            setWait(false)
            const optionJSON = localStorage.getItem('option')
            const isEqual = optionJSON === JSON.stringify(option)
            if (!isEqual) {
                setIsChangeOption(true)
            } else {
                setIsChangeOption(false)
            }
        },
        700,
        [option]
    )

    useEffect(() => {
        const optionJSON = localStorage.getItem('option')
        if (null !== optionJSON) {
            window.addEventListener('storage', () => {
                setOption(JSON.parse(optionJSON))
            })
        } else {
            localStorage.setItem('option', JSON.stringify(option))
        }
    }, [])


    const multiLayer = (layerId: any, target: any) => {
        const origin = {...originalval}
        if (layerIds.length > 0) {
            const newLayerIds = layerIds.map((el) => {
                if (el === layerId) {
                    let name=el.openObject().getName()
                    let color=el.openObject().getColor().getColor()

                    if (!origin[name]) origin[name] = {
                        r:color[0],
                        g:color[1],
                        b:color[2],
                        on:true,
                    }

                    if (target === 'visible'){
                        el.openObject().setVisible(!el.openObject().getVisible()) 
                    }
                    else if (target === 'color'){
                        let r, g, b
                        if(origin[name].on) {
                            r=theme.type === 'light'? 0 : 240
                            g=theme.type === 'light'? 0 : 240
                            b=theme.type === 'light'? 0 : 240
                            const newColor = new entityPainter.lib.OdTvColorDef(r, g, b)
                            el.openObject().setColor(newColor)
                            origin[name].on = false
                        }
                        else {
                            r=origin[name].r
                            g=origin[name].g
                            b=origin[name].b
                            const newColor = new entityPainter.lib.OdTvColorDef(r, g, b)
                            el.openObject().setColor(newColor)
                            origin[name].on = true
                        }
                    }
                }
                return el
            })
            setLayerIds(newLayerIds)
            setOriginalval(origin)
        }
    }

    const IOAll =(target:any)=>{
        const origin = {...originalval}
        const newLayerIds = layerIds.map((el) => {
            if (pipelayerIds.includes(el)) {
                let name=el.openObject().getName()
                let color=el.openObject().getColor().getColor()

                if (!origin[name]) origin[name] = {
                    r:color[0],
                    g:color[1],
                    b:color[2],
                    on:true,
                }
                if (target === 'visible'){
                    el.openObject().setVisible(!all.visible)
                    setAll({
                        color : all.color,
                        visible : !all.visible
                    })
                }
                else if (target === 'color'){
                    let r, g, b
                    if(!all.color){ // 전부 켜기
                        r=origin[name].r
                        g=origin[name].g
                        b=origin[name].b
                        const newColor = new entityPainter.lib.OdTvColorDef(r, g, b)
                        el.openObject().setColor(newColor)
                        origin[name].on = true
                    }
                    else { // 색만 끄기
                        r=theme.type === 'light'? 0 : 240
                        g=theme.type === 'light'? 0 : 240
                        b=theme.type === 'light'? 0 : 240
                        const newColor = new entityPainter.lib.OdTvColorDef(r, g, b)
                        el.openObject().setColor(newColor)
                        origin[name].on = false
                    }
                    setAll({
                        color : !all.color,
                        visible : all.visible
                    })
                }
            }
            return el
        })
        setLayerIds(newLayerIds)
        setOriginalval(origin)
    }

    useEffect(() => {
        const newLayerIds = layerIds.map((el) => {
            if (pipelayerIds.includes(el)) {
                let name=el.openObject().getName()
                let color=el.openObject().getColor().getColor()

                if (originalval[name] && originalval[name].on == false){
                    let r, g, b
                    let sw = false
                    
                    if(color && theme.type == 'light'){
                        r=0 
                        g=0
                        b=0
                        sw = true
                    }
                    else if (color && theme.type == 'dark'){
                        r=240
                        g=240
                        b=240
                        sw = true
                    }

                    if (sw){
                        const newColor = new entityPainter.lib.OdTvColorDef(r, g, b)
                        el.openObject().setColor(newColor)
                    }
    
                }
            }
            return el
        })
        setLayerIds(newLayerIds)
    }, [theme])
    
    const layerKey = ['6_','1_Valve(OPEN)']
    const notLayerKey = ['6_기타유체'] 

    const getLayers = useMemo((): JSX.Element[] => {
        const elements: JSX.Element[] = []

        elements.push(
            <div key = "ALL" style ={{display:'flex', flexDirection : 'row', alignItems:'center'}}>
                <div className={`layer-small-btn`} 
                    title = {"전체 레이어 보임/숨김"}
                    onClick = {()=>{IOAll("visible")}}
                >
                    {icon_visible(all.visible)}
                </div>
                <div className={`layer-small-btn`} 
                    title = {"전체 컬러 켜기/끄기"}
                    onClick = {()=>{IOAll("color")}}
                >
                    {icon_colored(all.color)}
                </div>
                <div className={`layer-btn`}>
                    전체
                </div>
            </div>
        )
        elements.push(<div
            style = {{
                width : '100%',
                height : '0',
                borderTop : '1px solid #494d4f',
                margin : '2px 0'
            }}
        />)

        layerIds.forEach((layerId, idx) => {
            const layerObj = layerId.openObject()
            const layerName = layerObj.getName()
            const isOn = layerObj.getVisible()
            const isColored = 
                !originalval[layerName]? true : 
                originalval[layerName] && originalval[layerName].on? true : false

            const colorinline = layerObj.getColor().getColor()

            let check = layerKey.some(t => layerName.includes(t)) && notLayerKey.some(t => !layerName.includes(t))
            let styleobj = {}

            if(originalval[layerName]){
                styleobj = {color : `rgb(${originalval[layerName].r},${originalval[layerName].g},${originalval[layerName].b})`}
            }
            else if(colorinline.join(',') == '0,0,0' || colorinline.join(',') == '240,240,240'){
                styleobj = {}
            } 
            else styleobj = {color : `rgb(${colorinline.join(',')})`}


            if(check){
                elements.push(
                    <div key = {layerName} style ={{display:'flex', flexDirection : 'row', alignItems:'center'}}>
                        <div className={`layer-small-btn`} 
                            title = {"레이어 보임/숨김"}
                            onClick = {()=>{multiLayer(layerId, "visible")}}
                        >
                            {icon_visible(isOn)}
                        </div>
                        <div className={`layer-small-btn`} 
                            title = {"컬러 켜기/끄기"}
                            onClick = {()=>{multiLayer(layerId, "color")}}
                        >
                            {icon_colored(isColored)}
                        </div>
                        <div key={layerName} className={`layer-btn`}
                            style = {styleobj}
                        >
                            {layerName.includes('_')? layerName.split('_').slice(1).join('_'): layerName}
                        </div>
                    </div>
                )
                pipelayerIds.push(layerId)
            }
        })
        return elements
    }, [layerIds, multiLayer])


    const { lineWidth, isOriginalMode, highlightColor } = option

    function icon_visible(ison:any) {
        return ison?
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 6C18.812 6 23 12 23 12C23 12 18.812 18 12 18C5.188 18 1 12 1 12C1 12 5.188 6 12 6ZM12 16C15.943 16 18.926 13.516 20.379 12C19.339 10.915 17.517 9.343 15.125 8.531C15.6883 9.23091 15.9969 10.1016 16 11C16 12.0609 15.5786 13.0783 14.8284 13.8284C14.0783 14.5786 13.0609 15 12 15C10.9391 15 9.92172 14.5786 9.17157 13.8284C8.42143 13.0783 8 12.0609 8 11C8.00314 10.1016 8.3117 9.23091 8.875 8.531C6.482 9.343 4.659 10.916 3.621 12C5.076 13.518 8.058 16 12 16Z" 
                fill="rgb(240,240,240)"/>
        </svg>

        :<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M23 12C23 12 18.812 6 12 6C11.053 6 10.161 6.121 9.322 6.322L15.64 12.64C15.8747 12.125 15.9974 11.566 16 11C16 10.063 15.665 9.213 15.125 8.531C17.517 9.343 19.339 10.916 20.379 12C19.4921 12.9232 18.4906 13.7291 17.399 14.398L18.852 15.851C21.503 14.13 23 12 23 12ZM1 12C1 12 5.188 18 12 18C12.946 18 13.836 17.876 14.676 17.677L19 22L20.5 20.5L3.5 3.5L2 5L5.147 8.147C2.499 9.869 1 12 1 12ZM3.615 12.006C4.50228 11.0789 5.50636 10.2711 6.602 9.603L8 11C8 12.0609 8.42143 13.0783 9.17157 13.8284C9.92172 14.5786 10.9391 15 12 15L12.947 15.947C12.637 15.978 12.323 16 12 16C8.022 16 5.057 13.522 3.615 12.006Z" 
                fill="rgb(240,240,240)"/>
        </svg>
    }

    function icon_colored(ison:any) {
        return ison?
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C17.498 2 22 6.002 22 11C22 12.351 21.4 13.64 20.346 14.576C19.316 15.49 17.934 16 16.5 16H13.984C13.7609 15.9964 13.5431 16.0675 13.3651 16.202C13.1871 16.3365 13.0591 16.5266 13.0017 16.7422C12.9442 16.9578 12.9604 17.1864 13.0478 17.3916C13.1352 17.5969 13.2888 17.767 13.484 17.875C13.554 17.9137 13.6192 17.9607 13.678 18.015C14.0204 18.331 14.2588 18.7435 14.3616 19.198C14.4644 19.6524 14.4267 20.1274 14.2535 20.56C14.0804 20.9925 13.78 21.3623 13.392 21.6204C13.0041 21.8784 12.5469 22.0125 12.081 22.005L11.925 21.996L11.993 22L11.72 21.996C6.42 21.85 2.15 17.58 2.004 12.28L2 12C2 6.477 6.477 2 12 2ZM8.5 8.5C7.99542 8.49984 7.50943 8.69041 7.13945 9.0335C6.76947 9.37659 6.54284 9.84685 6.505 10.35L6.5 10.5C6.5 10.8956 6.6173 11.2822 6.83706 11.6111C7.05682 11.94 7.36918 12.1964 7.73463 12.3478C8.10009 12.4991 8.50222 12.5387 8.89018 12.4616C9.27814 12.3844 9.63451 12.1939 9.91421 11.9142C10.1939 11.6345 10.3844 11.2781 10.4616 10.8902C10.5387 10.5022 10.4991 10.1001 10.3478 9.73463C10.1964 9.36918 9.94004 9.05682 9.61114 8.83706C9.28224 8.6173 8.89556 8.5 8.5 8.5ZM16.5 8.5C15.9954 8.49984 15.5094 8.69041 15.1395 9.0335C14.7695 9.37659 14.5428 9.84685 14.505 10.35L14.5 10.5C14.5 10.8956 14.6173 11.2822 14.8371 11.6111C15.0568 11.94 15.3692 12.1964 15.7346 12.3478C16.1001 12.4991 16.5022 12.5387 16.8902 12.4616C17.2781 12.3844 17.6345 12.1939 17.9142 11.9142C18.1939 11.6345 18.3844 11.2781 18.4616 10.8902C18.5387 10.5022 18.4991 10.1001 18.3478 9.73463C18.1964 9.36918 17.94 9.05682 17.6111 8.83706C17.2822 8.6173 16.8956 8.5 16.5 8.5ZM12.5 5.5C11.9954 5.49984 11.5094 5.69041 11.1395 6.0335C10.7695 6.37659 10.5428 6.84684 10.505 7.35L10.5 7.5C10.5 7.89556 10.6173 8.28224 10.8371 8.61114C11.0568 8.94004 11.3692 9.19638 11.7346 9.34776C12.1001 9.49913 12.5022 9.53874 12.8902 9.46157C13.2781 9.3844 13.6345 9.19392 13.9142 8.91421C14.1939 8.63451 14.3844 8.27814 14.4616 7.89018C14.5387 7.50222 14.4991 7.10009 14.3478 6.73463C14.1964 6.36918 13.94 6.05682 13.6111 5.83706C13.2822 5.6173 12.8956 5.5 12.5 5.5Z" 
                fill="rgb(240,240,240)"/>
        </svg>
        :
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 15H14C13.5539 14.9928 13.1181 15.135 12.7621 15.404C12.4061 15.673 12.1503 16.0533 12.0353 16.4844C11.9203 16.9155 11.9528 17.3727 12.1276 17.7833C12.3025 18.1938 12.6095 18.5341 13 18.75C13.1997 18.9342 13.3366 19.1764 13.3915 19.4425C13.4465 19.7085 13.4167 19.9851 13.3064 20.2334C13.196 20.4816 13.0107 20.6891 12.7764 20.8266C12.5421 20.9641 12.2705 21.0247 12 21C10.2209 21 8.48174 20.4728 7.00217 19.4848C5.52261 18.4969 4.36903 17.0926 3.68717 15.4494C3.00531 13.8062 2.82576 11.9977 3.1712 10.2525C3.51664 8.50726 4.37157 6.90357 5.628 5.644M8 4C9.236 3.377 10.569 3 12 3C16.97 3 21 6.582 21 11C21 12.06 20.526 13.078 19.682 13.828C19.345 14.1263 18.9651 14.3724 18.555 14.558" 
                stroke="rgb(240,240,240)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M3 3L21 21M7.5 10.5C7.5 10.7652 7.60536 11.0196 7.79289 11.2071C7.98043 11.3946 8.23478 11.5 8.5 11.5C8.76522 11.5 9.01957 11.3946 9.20711 11.2071C9.39464 11.0196 9.5 10.7652 9.5 10.5C9.5 10.2348 9.39464 9.98043 9.20711 9.79289C9.01957 9.60536 8.76522 9.5 8.5 9.5C8.23478 9.5 7.98043 9.60536 7.79289 9.79289C7.60536 9.98043 7.5 10.2348 7.5 10.5ZM11.5 7.5C11.5 7.76522 11.6054 8.01957 11.7929 8.20711C11.9804 8.39464 12.2348 8.5 12.5 8.5C12.7652 8.5 13.0196 8.39464 13.2071 8.20711C13.3946 8.01957 13.5 7.76522 13.5 7.5C13.5 7.23478 13.3946 6.98043 13.2071 6.79289C13.0196 6.60536 12.7652 6.5 12.5 6.5C12.2348 6.5 11.9804 6.60536 11.7929 6.79289C11.6054 6.98043 11.5 7.23478 11.5 7.5ZM15.5 10.5C15.5 10.7652 15.6054 11.0196 15.7929 11.2071C15.9804 11.3946 16.2348 11.5 16.5 11.5C16.7652 11.5 17.0196 11.3946 17.2071 11.2071C17.3946 11.0196 17.5 10.7652 17.5 10.5C17.5 10.2348 17.3946 9.98043 17.2071 9.79289C17.0196 9.60536 16.7652 9.5 16.5 9.5C16.2348 9.5 15.9804 9.60536 15.7929 9.79289C15.6054 9.98043 15.5 10.2348 15.5 10.5Z" 
                stroke="rgb(240,240,240)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>


    }

    return (
        isShowPipeLayer? <div
            className={process.env.REACT_APP_DB === '한수원' ? 'pipelayer-menu-container' : 'pipelayer-menu-container-kospo'}
        >
            {/* title */}
            <section style={{ display: 'flex', flexDirection: 'row', alignItems:'center', margin : '12px 0px', justifyContent:'space-between'}}>
                {/* 뱃지 */}
                <div style={{fontSize:'16px'}}>
                        유체 레이어
                </div>
                {/* 버튼 */}
                <div style={{display:'flex', flexDirection: 'row'}}>
                    <button className="pipelayer-save-btn" onClick={() => setFold(!fold)}>
                        {icons.fold(!fold)}
                    </button>
                    <button className="pipelayer-save-btn" onClick={() => setIsShowPipeLayer(false)}>
                        {icons.close()}
                    </button>
                </div>
            </section>
            {/* 레이어 */}
            {!fold && <div id="pipelayer-list-container" className={'open'}>
                <section id="layer-section">{layerIds.length > 0 && getLayers}</section>
            </div>}
        </div>
    : <></>)
}

