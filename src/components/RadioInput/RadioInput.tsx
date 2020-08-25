import React from 'react'

export default class RadioInput extends React.Component {
    state={
        checked:false
    }
    props:{
        onSelect?: (any?: any) => any,
        label:string,
        checked?:boolean
    }
    constructor(props:any){
        super(props)
        this.props=props
    }
    handleOptionChange = ()=>{
        this.setState({
            checked: !this.state.checked
        },()=>{ 
            const { onSelect } = this.props
            if ( onSelect) {
                onSelect(this.state.checked)
            }
        })
    }
    render() {
        const { label } = this.props
        const { checked } = this.state
        return (
            <div className="radio-form-container f-12 pointer" onClick={this.handleOptionChange}>
                <div className="form-check row">
                    <div className={`form-check-input${checked?" checked":""}`}>
                        <div className="circle"/>
                    </div>
                    {label}
                </div>
            </div>
        )
    }
}
