import React, { CSSProperties } from 'react';
type InputProps = {
    placeholder?: string,
    value?: string
    className?: string
    onChangeText?: (value: string) => any
    style?: CSSProperties;
    iconStyle?: CSSProperties;
}
export default class SearchBar extends React.Component<InputProps> {
    input: any
    state: {
        value: string
    } = {
        value: ""
    }
    static getDerivedStateFromProps(props:InputProps, state:{value: string}) {
        if (typeof props.value==="string" ) {
            return {
                value: props.value
            };
        }
        return null;
    }
    onChange(e: any) {
        const value = e.target.value
        this.setState({ value }, () => {
            const { onChangeText } = this.props
            if (onChangeText) {
                onChangeText(value)
            }
        })
    }
    render() {
        const { style, iconStyle } = this.props
        const {value}=this.state
        return (
            <div className="khula-search-bar-container" style={{ ...style ? style : null }}>
                <input className="search-input" type="text" placeholder="Enter your search criteria here" value={value} onChange={(e) => this.onChange(e)} ref={(r) => this.input = r} />
                <span className="icon-magnifier pointer" style={{ ...iconStyle ? iconStyle : null }}></span>
            </div>
        )
    };
}