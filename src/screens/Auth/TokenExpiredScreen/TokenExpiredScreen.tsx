import React from 'react'
import { Link } from 'react-router-dom'
import { IRouteScreenProps } from 'constants/interfaces'
import animationData from "assets/animations/brokenlink.json"
import Lottie from 'react-lottie'
import logo from 'assets/images/logo.png'

export default class TokenExpiredScreen extends React.Component<IRouteScreenProps> {
    render() {
        const defaultOptions = {
            loop: true,
            autoplay: true,
            animationData: animationData,
            rendererSettings: {
                preserveAspectRatio: 'xMidYMid slice'
            }
        };
        return (
            <div className="token-container">
            <div className="logo">
                <img className="logo-img" src={logo} alt="logo" />
            </div>
                <div className="row token-row">
                    <div className="token-animation-contain">
                        <Lottie options={defaultOptions}
                            height={200}
                            width={200}
                        />
                    </div>
                    <div className="line" />
                    <div className="token-text-container" style={{ alignItems: "center" }}>
                        <div>It seems your <span className="green">token</span></div>
                        <div style={{ marginBottom: 10 }}>has expired.</div>
                        <Link to="/login">
                        <div className="token-btn btn">
                            Log in here
                            <span className="icon icon-chevron-right"/>
                        </div>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }
}
