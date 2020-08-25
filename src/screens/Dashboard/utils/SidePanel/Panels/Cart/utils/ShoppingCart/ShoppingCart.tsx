import React from 'react'
import animationData from "assets/animations/empty-cart.json"
import Lottie from 'react-lottie'

type ShoppingCartProps = {
    size?: number
    loop?: boolean
    autoplay?: boolean,
}

export default class ShoppingCart extends React.Component<ShoppingCartProps> {
    render() {
        const { size = 200, loop=false, autoplay=true } = this.props
        const defaultOptions = {
            loop,
            autoplay,
            animationData,
            rendererSettings: {
                preserveAspectRatio: 'xMidYMid slice'
            }
        }
        return (
            <Lottie options={defaultOptions}
                height={size}
                width={size}
            />
        )
    }
}
