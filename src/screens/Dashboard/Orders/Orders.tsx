import React from 'react';
import { IRouteScreenProps } from 'constants/interfaces';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';

export default class Orders extends React.Component<IRouteScreenProps>{

    createRow(name: string, calories: number, fat: number, carbs: number, protein: number): OrderRow{
        return { key: name, name, calories, fat, carbs, protein };
    }

    demoRows: OrderRow[] = [
        this.createRow('Frozen yoghurt', 159, 6.0, 24, 4.0),
        this.createRow('Ice cream sandwich', 237, 9.0, 37, 4.3),
        this.createRow('Eclair', 262, 16.0, 24, 6.0),
        this.createRow('Cupcake', 305, 3.7, 67, 4.3),
        this.createRow('Gingerbread', 356, 16.0, 49, 3.9),
    ]

    render() {
        return (
            <div className="orders-container page-container roboto">
                <div className="orders-title">Depot Orders</div>
                <div className="orders-section">
                    <OrdersTable rows={this.demoRows}/>
                </div>
            </div>
        )
    }
}

type OrderRow = {
    key: string
    name: string
    calories: number
    fat: number
    carbs: number
    protein: number
}

export function OrdersTable(props: {rows: OrderRow[]}) {

    const useStyles = makeStyles({
        table: {
            minWidth: 650,
        },
    });
    const classes = useStyles();

    return (
        <TableContainer component={Paper}>
            <Table className={classes.table} aria-label="a dense table">
                <TableHead>
                    <TableRow>
                        <TableCell>Dessert (100g serving)</TableCell>
                        <TableCell align="right">Calories</TableCell>
                        <TableCell align="right">Fat&nbsp;(g)</TableCell>
                        <TableCell align="right">Carbs&nbsp;(g)</TableCell>
                        <TableCell align="right">Protein&nbsp;(g)</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {props.rows.map((row) => (
                        <TableRow key={row.key}>
                            <TableCell component="th" scope="row">{row.name}</TableCell>
                            <TableCell align="right">{row.calories}</TableCell>
                            <TableCell align="right">{row.fat}</TableCell>
                            <TableCell align="right">{row.carbs}</TableCell>
                            <TableCell align="right">{row.protein}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
