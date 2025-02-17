import React, {useCallback, useEffect, useState} from 'react';
import {
  IFarmer,
  IFarmInputProgramInput,
  IProduce,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {Box, Button, Card, Grid, Snackbar, Typography} from '@material-ui/core';
import {ProductState} from 'appredux/reducers/reducer-products';
import moment from 'moment/moment';
import {apiGetFarmer, apiGetInputProducts, apiGetProduce} from 'constants/Api';
import {
  reduxMoveCreateProgramLineDown,
  reduxMoveCreateProgramLineUp,
  reduxRemoveCreateProgramLine,
  reduxSetProducts,
  reduxToggleSidePanel,
} from 'appredux/actions';
import {NavigationService} from 'services/index';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import {Route} from 'react-router-dom';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import SidePanel from 'screens/Dashboard/utils/SidePanel/SidePanel';
import {ESidePanelView} from 'constants/index';
import {CreateProgramState} from 'appredux/reducers/reducer-create-program';
import {ProgramLineTable} from 'screens/Dashboard/Programs/ProgramCreate/ProgramLineTable';

export function ProgramCreate(props: {
  user: ISupplierUserProfile;
  productState: ProductState;
  createProgramState: CreateProgramState;
}) {
  const program = props.createProgramState.program;
  const programLines = props.createProgramState.lines;

  const [, setIsLoadingAllProducts] = useState(false);
  const [, setIsLoadingProduce] = useState(false);
  const [allProduce, setAllProduce] = useState<IProduce[]>([]);
  const [, setIsLoadingFarmer] = useState(false);
  const [farmer, setFarmer] = useState<IFarmer>();
  const [, setIsCreatingProgram] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);

  const loadAllProducts = useCallback(() => {
    const {user, productState} = props;
    const {lastUpdate, products} = productState;

    const productsAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(8, 'hours'),
    );
    const noProducts = !products?.length;

    if (productsAreExpired || noProducts) {
      setIsLoadingAllProducts(true);
      apiGetInputProducts(user)
        .then((products) => reduxSetProducts(products))
        .catch((error) => {
          alert('Error loading products. Please try again later');
          console.error(error);
        })
        .finally(() => setIsLoadingAllProducts(false));
    }
  }, []);

  useEffect(loadAllProducts, [loadAllProducts]);

  const loadAllProduce = useCallback(() => {
    setIsLoadingProduce(true);
    apiGetProduce()
      .then(setAllProduce)
      .catch((err) => {
        alert('Failed to load produce at the moment. Please try again later');
        console.error('Failed to load produce', err);
      })
      .finally(() => setIsLoadingProduce(false));
  }, []);

  useEffect(loadAllProduce, [loadAllProduce]);

  const loadFarmer = useCallback((email: string) => {
    setIsLoadingFarmer(true);
    apiGetFarmer(email)
      .then(setFarmer)
      .catch((err) => {
        alert('Failed to load farmer at the moment. Please try again later');
        console.error('Failed to farmer', err);
      })
      .finally(() => setIsLoadingFarmer(false));
  }, []);

  useEffect(() => {
    if (program?.farmerEmail) loadFarmer(program?.farmerEmail);
    else setFarmer(undefined);
  }, [program?.farmerEmail]);

  useEffect(() => {
    if (!program) onEditProgram();
  }, [program]);

  const handleProgramCreate = () => {
    setIsCreatingProgram(true);
    new Promise((resolve) => setTimeout(resolve, 2000))
      // .then((quote) => reduxAddProgram(quote))
      // .then(() => setShowSnackbar(true))
      .catch((err) => {
        alert(
          'Failed to create program at the moment. Please try again later.',
        );
        console.error('Failed to create program ', err);
      })
      .then(() => {
        setIsCreatingProgram(false);
        setTimeout(() => NavigationService.navigate('programs'), 1000);
      });
  };

  const onEditProgram = () => {
    const type = {
      panelType: ESidePanelView.ADD_PROGRAM,
      data: program,
    };
    reduxToggleSidePanel(true, type, false);
  };

  const onAddProgramLine = () => {
    const type = {
      panelType: ESidePanelView.ADD_PROGRAM_LINE,
    };
    reduxToggleSidePanel(true, type, false);
  };

  const onEditProgramLine = (index: number) => {
    const type = {
      panelType: ESidePanelView.EDIT_PROGRAM_LINE,
      data: {index, data: programLines?.[index]},
    };
    reduxToggleSidePanel(true, type, false);
  };

  const onCopyProgramLine = (index: number) => {
    const type = {
      panelType: ESidePanelView.COPY_PROGRAM_LINE,
      data: {...programLines?.[index]},
    };
    reduxToggleSidePanel(true, type, false);
  };

  const onRemoveProgramLine = (index: number) => {
    // todo confirm remove
    reduxRemoveCreateProgramLine(index);
  };

  const onMoveProgramLineUp = (index: number) => {
    reduxMoveCreateProgramLineUp(index);
  };

  const onMoveProgramLineDown = (index: number) => {
    reduxMoveCreateProgramLineDown(index);
  };

  return (
    <Box className="create-program">
      <AppBar className="app-bar" elevation={0}>
        <Toolbar>
          <Route
            render={({history}) => (
              <IconButton
                edge="start"
                color="inherit"
                onClick={() => history.replace('/programs')}
                aria-label="close"
              >
                <CloseIcon />
              </IconButton>
            )}
          />
          <Typography variant="h6" className="title">
            New Program
          </Typography>
        </Toolbar>
      </AppBar>
      <Box className="body">
        <div className="right-sidebar-section">
          <SidePanel />
        </div>
        <Box className="content">
          <ProgramCard
            program={program}
            farmer={farmer}
            onEditProgram={onEditProgram}
            onProgramSave={handleProgramCreate}
            allProduce={allProduce}
          />
          <Box className="line-actions-row">
            <Button
              color="primary"
              variant="outlined"
              disableElevation
              onClick={onAddProgramLine}
            >
              Add Line
            </Button>
          </Box>
          <ProgramLineTable
            lines={programLines || []}
            allProducts={props.productState.products}
            onEdit={onEditProgramLine}
            onCopy={onCopyProgramLine}
            onRemove={onRemoveProgramLine}
            onMoveUp={onMoveProgramLineUp}
            onMoveDown={onMoveProgramLineDown}
          />
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showSnackbar}
            onClose={() => setShowSnackbar(false)}
            autoHideDuration={3000}
            message="Program created"
          />
        </Box>
      </Box>
    </Box>
  );
}

function ProgramCard(props: {
  farmer?: IFarmer;
  program?: IFarmInputProgramInput;
  onEditProgram: VoidFunction;
  onProgramSave: VoidFunction;
  allProduce?: IProduce[];
}) {
  const {farmer, program, onEditProgram, onProgramSave, allProduce} = props;

  const farmName = () => {
    if (!farmer) return undefined;
    return farmer.farm?.name;
  };

  const farmerName = () => {
    if (!farmer) return undefined;
    return farmer.name + ' ' + farmer.surname;
  };

  const findProduce = (id: any) => {
    return allProduce?.find((produce) => produce.id === id);
  };

  return (
    <Card className="program-card" variant="outlined">
      <Box className="title-row">
        <Typography variant="h6">{farmName() || 'My Program'}</Typography>
        <Box className="actions">
          <Button
            color="primary"
            variant="outlined"
            disableElevation
            onClick={onEditProgram}
          >
            Edit Program
          </Button>
          <Button
            color="primary"
            variant="contained"
            disableElevation
            onClick={onProgramSave}
          >
            Save Program
          </Button>
        </Box>
      </Box>
      <Grid container={true} spacing={2}>
        <ProgramCardTile title="Farmer" value={farmerName() || '_'} />
        <ProgramCardTile
          title="Crop"
          value={findProduce(program?.produceId)?.name || '_'}
        />
        <ProgramCardTile title="Type" value={program?.type || '_'} />
        <ProgramCardTile title="Hectares" value={program?.hectares || '_'} />
      </Grid>
    </Card>
  );
}

function ProgramCardTile(props: {title: string; value?: string | number}) {
  return (
    <Grid className="program-card-tile" item xs={12} sm={6} md={3}>
      <Typography className="title" variant="overline">
        {props.title}
      </Typography>
      <Typography variant="body1">{props.value}</Typography>
    </Grid>
  );
}
