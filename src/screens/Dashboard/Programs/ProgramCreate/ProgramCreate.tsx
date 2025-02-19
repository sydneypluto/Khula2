import React, { useCallback, useEffect, useState } from 'react';
import {
  IFarmer,
  IFarmInputProgramInput,
  IProduce,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  Box,
  Button,
  Card,
  Grid,
  Snackbar,
  Typography,
} from '@material-ui/core';
import moment from 'moment';
import {
  apiGetFarmer,
  apiGetInputProducts,
  apiGetProduce,
} from 'constants/Api';
import {
  reduxMoveCreateProgramLineDown,
  reduxMoveCreateProgramLineUp,
  reduxRemoveCreateProgramLine,
  reduxSetProducts,
  reduxToggleSidePanel,
} from 'appredux/actions';
import { NavigationService } from 'services/index';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faPenToSquare,
  faSave,
  faArrowRight,
} from '@fortawesome/pro-regular-svg-icons';
import { faSparkles } from '@fortawesome/pro-solid-svg-icons';

import { ESidePanelView } from 'constants/index';
import { ProgramLineTable } from 'screens/Dashboard/Programs/ProgramCreate/ProgramLineTable';
import { ProductState } from 'appredux/reducers/reducer-products';
import { CreateProgramState } from 'appredux/reducers/reducer-create-program';

import './ProgramCreate.scss';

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
  const [, setIsCreatingProgram] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);

  // Load products if none or expired
  const loadAllProducts = useCallback(() => {
    const { user, productState } = props;
    const { lastUpdate, products } = productState;
    const productsAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(8, 'hours')
    );
    const noProducts = !products?.length;

    if (productsAreExpired || noProducts) {
      setIsLoadingAllProducts(true);
      apiGetInputProducts(user)
        .then((loadedProducts) => reduxSetProducts(loadedProducts))
        .catch((error) => {
          alert('Error loading products. Please try again later');
          console.error(error);
        })
        .finally(() => setIsLoadingAllProducts(false));
    }
  }, [props]);

  useEffect(loadAllProducts, [loadAllProducts]);

  // Load produce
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

  // Load farmer if we have farmerEmail
  const [farmer, setFarmer] = useState<IFarmer>();
  const loadFarmer = useCallback((email: string) => {
    setIsLoadingFarmer(true);
    apiGetFarmer(email)
      .then((result) => setFarmer(result))
      .catch((err) => {
        alert('Failed to load farmer. Please try again later');
        console.error(err);
      })
      .finally(() => setIsLoadingFarmer(false));
  }, []);

  useEffect(() => {
    if (program?.farmerEmail) {
      loadFarmer(program.farmerEmail);
    } else {
      setFarmer(undefined);
    }
  }, [program?.farmerEmail, loadFarmer]);

  // "Save" logic
  const handleProgramCreate = () => {
    setIsCreatingProgram(true);
    new Promise((resolve) => setTimeout(resolve, 2000))
      .catch((err) => {
        alert('Failed to create program at the moment. Please try again later.');
        console.error('Failed to create program', err);
      })
      .then(() => {
        setIsCreatingProgram(false);
        setShowSnackbar(true);
        // After 1 second, navigate back to /programs
        setTimeout(() => {
          NavigationService.navigate('/programs');
        }, 1000);
      });
  };

  // "Edit Program" => side panel
  const onEditProgram = () => {
    reduxToggleSidePanel(
      true,
      { panelType: ESidePanelView.ADD_PROGRAM, data: program },
      false
    );
  };

  // Program lines management
  const onAddProgramLine = () => {
    reduxToggleSidePanel(true, { panelType: ESidePanelView.ADD_PROGRAM_LINE }, false);
  };
  const onEditProgramLine = (index: number) => {
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.EDIT_PROGRAM_LINE,
        data: { index, data: programLines?.[index] },
      },
      false
    );
  };
  const onRemoveProgramLine = (index: number) => {
    reduxRemoveCreateProgramLine(index);
  };
  const onMoveProgramLineUp = (index: number) => {
    reduxMoveCreateProgramLineUp(index);
  };
  const onMoveProgramLineDown = (index: number) => {
    reduxMoveCreateProgramLineDown(index);
  };
  const onCopyProgramLine = (index: number) => {
    console.log(`Copying program line at index ${index}`);
    // add your logic
  };

  return (
    <Box className="create-program">
      {/* "Back to Programs" row */}
      <Box className="back-row" onClick={() => NavigationService.navigate('/programs')}>
        <FontAwesomeIcon icon={faArrowLeft} className="back-icon" />
        <Typography variant="body1" className="back-text">
          Back to Programs
        </Typography>
      </Box>

      <Box className="content-wrapper">
        <ProgramCard
          program={program}
          farmer={farmer}
          onEditProgram={onEditProgram}
          onProgramSave={handleProgramCreate}
          allProduce={allProduce}
        />

        <Box className="line-actions-row">
          <Button className="add-line-btn" onClick={onAddProgramLine}>
            + Add New Product
          </Button>
          <Button
            className="auto-create-btn"
            onClick={() => alert('AI Autocreate clicked')}
          >
            <FontAwesomeIcon icon={faSparkles} className="ai-icon" />
            AI Autocreate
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
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          open={showSnackbar}
          onClose={() => setShowSnackbar(false)}
          autoHideDuration={3000}
          message="Program created"
        />
      </Box>
    </Box>
  );
}

/** Program Card */
function ProgramCard(props: {
  farmer?: IFarmer;
  program?: IFarmInputProgramInput & {
    fieldPolygon?: {
      soilData?: any; // or your specific SoilData type
    };
  };
  onEditProgram: VoidFunction;
  onProgramSave: VoidFunction;
  allProduce?: IProduce[];
}) {
  const { farmer, program, onEditProgram, onProgramSave, allProduce } = props;

  const farmName = () => farmer?.farm?.name || '';
  const farmerName = () => (farmer ? farmer.name + ' ' + farmer.surname : '_');
  const findProduce = (id: any) => allProduce?.find((p) => p.id === id);

  // Handler for "View results" => open side panel with soil data
  const handleSoilDataView = () => {
    const soilData = program?.fieldPolygon?.soilData;
    if (!soilData) {
      alert('No soil data found for this field!');
      return;
    }
    // Toggle side panel to show soil data
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.ADD_SOIL_DATA, // or your actual panel
      data: soilData,
    }, false);
  };

  return (
    <Card className="program-card">
      {/* The Status Tag */}
      <Box className="status-tag">Draft</Box>

      <Box className="top-row">
        <Typography className="program-name">
          {farmName() || 'Untitled Program'}
        </Typography>
        <Box className="program-actions">
          <Button className="edit-program-btn" onClick={onEditProgram}>
            <FontAwesomeIcon icon={faPenToSquare} className="edit-icon" />
            Edit Program
          </Button>
          <Button className="save-program-btn" onClick={onProgramSave}>
            <FontAwesomeIcon icon={faSave} className="icon-left" />
            Save Program
          </Button>
        </Box>
      </Box>

      <Grid container spacing={2}>
        <ProgramCardTile title="Author" value={farmerName()} />
        <ProgramCardTile title="Field" value={program?.fieldName || 'Field 1'} />
        <ProgramCardTile
          title="Crop"
          value={findProduce(program?.produceId)?.name || '_'}
        />
        <ProgramCardTile title="Hectares" value={program?.hectares || '_'} />
        <ProgramCardTile
          title="Program type"
          value={program?.type || 'Fertiliser'}
        />

        {/* The "Soil details" tile with new onClick */}
        <ProgramCardTile
          title="Soil details"
          value={
            <Button className="view-results-btn" onClick={handleSoilDataView}>
              View results
              <FontAwesomeIcon icon={faArrowRight} className="icon-left" />
            </Button>
          }
        />
      </Grid>
    </Card>
  );
}

/** Each tile in the card */
function ProgramCardTile(props: { title: string; value?: any }) {
  return (
    <Grid item xs={12} sm={6} md={4} className="program-card-tile">
      <Typography className="tile-title">{props.title}</Typography>
      <Typography className="tile-value" variant="body1">
        {props.value}
      </Typography>
    </Grid>
  );
}
