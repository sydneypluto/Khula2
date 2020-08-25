import React from 'react'
type InputProps = {
    placeholder?: string,
    value?: string
    className?: string
    isWhite?: boolean
    type?: "text" | "email" | "password" | "number"
    onChangeText: (value: string) => any

}
export default class Input extends React.Component<InputProps>{
    input: any
    state: {
        open: boolean
        value: string
    } = {
        open: false,
        value: ""
    }
    static getDerivedStateFromProps(props:InputProps, state:{open: boolean,value: string}) {
      if (typeof props.value==="string" && props.value !== state.value) {
        return {
          value: props.value
        };
      }
      return null;
    }
    onInputBlur() {
        const { value } = this.state
        if (value.length === 0) {
            this.setState({ open: false })
        }
    }
    onLabelClick() {
        this.setState({ open: true })
        if (this.input) {
            this.input.focus()
        }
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
    cleanLegend = (legend:string) => legend?`${legend.replace(/ /g,"_")}`:"";
    render() {
        const { placeholder = "Label", className, type = "text", isWhite = false } = this.props
        const { open, value } = this.state

        return (
            <div className={`khula-input-component-container${className ? ` ${className}` : ""}${(open || value.length > 0) ? ` open` : ""}`} >
                <div className="khula-legend-item">{this.cleanLegend(placeholder)}</div>
                <div className="khula-label-item-container" onClick={() => this.onLabelClick()}>
                    <span className="khula-label">{placeholder}</span>
                </div>
                <input className={`khula-input ${isWhite ? "whiteBackground" : ""}`} value={value} onChange={(e) => this.onChange(e)} ref={(r) => this.input = r} onBlur={() => this.onInputBlur()} type={type} />
            </div>
        );
    }
}
