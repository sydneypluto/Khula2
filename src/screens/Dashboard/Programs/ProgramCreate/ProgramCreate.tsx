import React, { useCallback, useEffect, useState } from 'react';
import {
  IFarmer,
  IFarmInputProduct,
  IFarmInputProgramInput,
  IProduce,
  ISoilData,
  ISoilSampling,
  ISupplierUserProfile,
} from 'constants/interfaces';
import { Box, Button, Card, Grid, Snackbar, Typography } from '@material-ui/core';
import {
  apiGenerateAIProgram,
  apiGenerateKhulaProgram,
  apiGetFarmer,
  apiGetProduce,
  getAllInputProducts,
} from 'constants/Api';
import {
  reduxAddCreateProgramLine,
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
import animationData from 'assets/animations/loading-ai.json';

import './ProgramCreate.scss';
import Lottie from 'react-lottie';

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
  const [creatingProgramAI, setCreatingProgramAI] = useState(false);
  const [products, setProducts] = useState<IFarmInputProduct[]>([]);

  // State for looping loader message
  const [aiMessageIndex, setAiMessageIndex] = useState<number>(0);
  const aiMessages = [
    "Analyzing program details",
    "Reviewing soil data",
    "Comparing input products",
    "Validating nutrient norms",
    "Assessing yield targets",
    "Evaluating water requirements",
    "Calculating fertiliser ratios",
    "Mapping field patterns",
    "Cross-checking historical data",
    "Finalizing program insights"
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (creatingProgramAI) {
      interval = setInterval(() => {
        setAiMessageIndex(prev => (prev + 1) % aiMessages.length);
      }, 4000);
    } else {
      setAiMessageIndex(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [creatingProgramAI, aiMessages.length]);

  // Load products if none or expired
  const loadAllProducts = () => {
    setIsLoadingAllProducts(true);
    getAllInputProducts()
      .then((loadedProducts) => {
        setProducts(loadedProducts);
        reduxSetProducts(loadedProducts);
      })
      .catch((error) => {
        alert('Error loading products. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoadingAllProducts(false));
  };

  useEffect(loadAllProducts, []);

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

    apiGenerateKhulaProgram({ ...program, lines: programLines }).then((res) => {
      setIsCreatingProgram(false);
      NavigationService.navigate('/programs');
    });
  };

  // "Edit Program" => side panel
  const onEditProgram = () => {
    reduxToggleSidePanel(
      true,
      { panelType: ESidePanelView.ADD_PROGRAM, data: program },
      false,
    );
  };

  // Program lines management
  const onAddProgramLine = () => {
    reduxToggleSidePanel(
      true,
      { panelType: ESidePanelView.ADD_PROGRAM_LINE },
      false,
    );
  };
  const onEditProgramLine = (index: number) => {
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.EDIT_PROGRAM_LINE,
        data: { index, data: programLines?.[index] },
      },
      false,
    );
  };
  const parseApplicationRate = (rateString: string) => {
    const parts = rateString.split(' ');
    if (parts.length === 2) {
      const splitUnits = parts[1].split('/');
      return {
        value: parseFloat(parts[0]),
        unit: splitUnits[0],
        coverage: splitUnits[1],
      };
    }
    return { value: 0, unit: 'unit', coverage: 'unit' };
  };
  const createProgramAI = () => {
    const soilData = program?.fieldPolygon?.soilData;
    const soilSampleData: ISoilData = {
      Ca: soilData?.Ca || 0,
      K: soilData?.K || 0,
      Mg: soilData?.Mg || 0,
      Na: soilData?.Na || 0,
      P: soilData?.P || 0,
      ph: soilData?.pH || 0,
      exchangeableAcidity: soilData?.exhangableAcidity || 0,
      totalCations: soilData?.cations || 0,
    };
    const produce = allProduce.find((item) => item.id === program?.produceId);
    const soilSendData: ISoilSampling = {
      farmSize: program?.hectares || 1,
      landType: 'Dry land',
      location: 'Kwazulu natal',
      plantDate: new Date().toISOString(),
      produce: produce?.name || 'Maize',
      soilData: soilSampleData,
      soilType: 'Clay',
      target: 10,
      wateringType: 'Drip',
    };
    setCreatingProgramAI(true);
    apiGenerateAIProgram(soilSendData).then(async (res) => {
      let useProducts = products;
      console.log('loaded products', products);
      if (useProducts.length === 0) {
        useProducts = await getAllInputProducts();
      }
      const programAI = res;
      // Transform data
      programAI.map((item: any) => {
        const product = useProducts.find(
          (serachItem) => serachItem.id == item.product.id,
        );
        if (product) {
          const { value, unit, coverage } = parseApplicationRate(
            item.applicationRate,
          );
          reduxAddCreateProgramLine({
            productId: item.product.id,
            when:
              item.applicationStage.charAt(0).toUpperCase() +
              item.applicationStage.slice(1),
            quantity:
              Math.ceil(value / (product?.size || 1)) *
              (program?.hectares || 1) || 1,
            applicationRate: value,
            applicationUnit: unit,
            applicationType: coverage.includes('ha')
              ? 'Per Hectare'
              : `Per ${coverage}`,
            applicationTypePerHectare: unit.includes('ha') ? 1 : 0,
            comment: `${item.applicationStyle}\n\nNB:${item.notes}`,
          });
          return {
            productId: item.product.id,
            when:
              item.applicationStage.charAt(0).toUpperCase() +
              item.applicationStage.slice(1),
            quantity: value,
            applicationRate: value,
            applicationUnit: unit,
            applicationType: coverage.includes('ha')
              ? 'Per Hectare'
              : `Per ${coverage}`,
            applicationTypePerHectare: unit.includes('ha') ? 1 : 0,
            comment: `${item.applicationStyle}\n\nNB:${item.notes}`,
          };
        } else {
          console.log('product not found', item);
        }
      });
      setCreatingProgramAI(false);
    });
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
      <Box
        className="back-row"
        onClick={() => NavigationService.navigate('/programs')}
      >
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
            onClick={() => {
              createProgramAI();
            }}
          >
            <FontAwesomeIcon icon={faSparkles} className="ai-icon" />
            AI Autocreate
          </Button>
        </Box>

        {creatingProgramAI ? (
          <Box className="ai-loader-container">
            <LoadingProgramAI />
            <Typography className="ai-loader-message">
              {aiMessages[aiMessageIndex]}
            </Typography>
          </Box>
        ) : (
          <ProgramLineTable
            lines={programLines || []}
            allProducts={products}
            onEdit={onEditProgramLine}
            onCopy={onCopyProgramLine}
            onRemove={onRemoveProgramLine}
            onMoveUp={onMoveProgramLineUp}
            onMoveDown={onMoveProgramLineDown}
          />
        )}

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
      soilData?: any;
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
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.ADD_SOIL_DATA,
        data: soilData,
      },
      false,
    );
  };

  return (
    <Card className="program-card">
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
        <ProgramCardTile title="Crop" value={findProduce(program?.produceId)?.name || '_'} />
        <ProgramCardTile title="Hectares" value={program?.hectares || '_'} />
        <ProgramCardTile title="Program type" value={program?.type || 'Fertiliser'} />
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

function LoadingProgramAI() {
  return (
    <Lottie
      options={{
        loop: true,
        autoplay: true,
        animationData: animationData,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid slice',
        },
      }}
      height={300}
      width={300}
    />
  );
}

export default ProgramCreate;
