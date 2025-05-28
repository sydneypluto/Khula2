/* eslint-disable no-invalid-this */
import React, {useCallback, useEffect, useState} from 'react';
import {
  IFarmer,
  IFarmInputProduct,
  IFarmInputProgramInput,
  IProduce,
  ISoilData,
  ISoilSampling,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {Box, Button, Card, Grid, Snackbar, Typography} from '@material-ui/core';
import {
  apiGenerateAiProgram,
  apiGenerateKhulaProgram,
  apiGetFarmer,
  apiGetProduce,
  apiGetAllInputProducts,
} from 'constants/Api';
import {
  reduxAddCreateProgramLine,
  reduxMoveCreateProgramLineDown,
  reduxMoveCreateProgramLineUp,
  reduxRemoveCreateProgramLine,
  reduxSetProducts,
  reduxToggleSidePanel,
} from 'appredux/actions';
import {NavigationService} from 'services/index';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faPenToSquare,
  faSave,
  faArrowRight,
} from '@fortawesome/pro-regular-svg-icons';
import {faSparkles} from '@fortawesome/pro-solid-svg-icons';

import {ESidePanelView} from 'constants/index';
import {ProgramLineTable} from 'screens/Dashboard/Programs/ProgramCreate/ProgramLineTable';
import {ProductState} from 'appredux/reducers/reducer-products';
import {CreateProgramState} from 'appredux/reducers/reducer-create-program';
import Lottie from 'react-lottie';
import animationData from 'assets/animations/loading-ai.json';

import './ProgramCreate.scss';

/* -------------------------------------------------------------------------- */
/*  tiny helper                                                               */
/* -------------------------------------------------------------------------- */
const parseApplicationRate = (txt: string) => {
  const parts = txt.split(' ');
  if (parts.length !== 2) return {value: 0, unit: 'unit', coverage: 'unit'};
  const [v, per] = parts;
  const [unit, coverage] = per.split('/');
  return {value: parseFloat(v), unit, coverage};
};

/* ========================================================================== */
/*  MAIN COMPONENT                                                            */
/* ========================================================================== */
export function ProgramCreate(props: {
  user: ISupplierUserProfile;
  productState: ProductState;
  createProgramState: CreateProgramState;
}) {
  const program = props.createProgramState.program;
  const programLines = props.createProgramState.lines;

  /* ---------------- state ---------------- */
  const [products, setProducts] = useState<IFarmInputProduct[]>([]);
  const [allProduce, setAllProduce] = useState<IProduce[]>([]);
  const [farmer, setFarmer] = useState<IFarmer>();
  const [flags, setFlags] = useState({
    products: false,
    produce: false,
    farmer: false,
    creating: false,
    ai: false,
  });
  const [aiMsgIdx, setAiIdx] = useState(0);
  const [snack, setSnack] = useState(false);

  /* rotating AI messages */
  const aiMsgs = [
    'Analyzing program details',
    'Reviewing soil data',
    'Comparing input products',
    'Validating nutrient norms',
    'Assessing yield targets',
    'Evaluating water requirements',
    'Calculating fertiliser ratios',
    'Mapping field patterns',
    'Cross-checking historical data',
    'Finalizing program insights',
  ];
  useEffect(() => {
    if (!flags.ai) return;
    const id = setInterval(
      () => setAiIdx((i) => (i + 1) % aiMsgs.length),
      4000,
    );
    return () => clearInterval(id);
  }, [flags.ai]);

  /* ---------------- load catalogues ---------------- */
  useEffect(() => {
    setFlags((f) => ({...f, products: true}));
    apiGetAllInputProducts()
      .then((p) => {
        setProducts(p);
        reduxSetProducts(p);
      })
      .finally(() => setFlags((f) => ({...f, products: false})));
  }, []);

  useEffect(() => {
    setFlags((f) => ({...f, produce: true}));
    apiGetProduce()
      .then(setAllProduce)
      .finally(() => setFlags((f) => ({...f, produce: false})));
  }, []);

  /* optional farmer lookup (only runs if we actually have an email) */
  const fetchFarmer = useCallback((email: string) => {
    setFlags((f) => ({...f, farmer: true}));
    apiGetFarmer(email)
      .then(setFarmer)
      .finally(() => setFlags((f) => ({...f, farmer: false})));
  }, []);

  useEffect(() => {
    program?.farmerEmail
      ? fetchFarmer(program.farmerEmail)
      : setFarmer(undefined);
  }, [program?.farmerEmail, fetchFarmer]);

  /* ---------------- save / AI helpers ---------------- */
  const handleSave = () => {
    setFlags((f) => ({...f, creating: true}));
    apiGenerateKhulaProgram({...program, lines: programLines}).then(() => {
      setFlags((f) => ({...f, creating: false}));
      NavigationService.navigate('/programs');
    });
  };

  const handleAI = async () => {
    if (!program) return;
    setFlags((f) => ({...f, ai: true}));

    /* soil payload */
    /* --- inside handleAI() -------------------------------------------------- */
    // before
    // const s = program.fieldPolygon?.soilData || {};

    // after  ✅  — just one line changed
    const s: any = program.fieldPolygon?.soilData || {};

    /* build soil-sample payload */
    const soil: ISoilData = {
      Ca: s.Ca ?? 0,
      K: s.K ?? 0,
      Mg: s.Mg ?? 0,
      Na: s.Na ?? 0,
      P: s.P ?? 0,
      ph: s.pH ?? 0,
      exchangeableAcidity: s.exchangeableAcidity ?? 0,
      totalCations: s.cations ?? 0,
    };

    const crop =
      allProduce.find((p) => p.id === program.produceId)?.name || 'Crop';
    const soilReq: ISoilSampling = {
      farmSize: program.hectares || 1,
      landType: 'Dry land',
      location: 'Unknown',
      plantDate: new Date().toISOString(),
      produce: crop,
      soilData: soil,
      soilType: 'Unknown',
      target: 10,
      wateringType: 'Unknown',
    };

    /* run AI + ensure we have a catalogue */
    const catalogue =
      products.length > 0 ? products : await apiGetAllInputProducts();
    const aiLines = await apiGenerateAiProgram(soilReq);

    aiLines.forEach((l: any) => {
      const prod = catalogue.find((p) => p.id === l.product.id);
      if (!prod) return;
      const {value, unit, coverage} = parseApplicationRate(l.applicationRate);

      reduxAddCreateProgramLine({
        productId: String(prod.id),
        when: l.applicationStage[0].toUpperCase() + l.applicationStage.slice(1),
        quantity: Math.ceil(value / (prod.size || 1)) * (program.hectares || 1),
        applicationRate: value,
        applicationUnit: unit,
        applicationType: coverage.includes('ha')
          ? 'Per Hectare'
          : `Per ${coverage}`,
        applicationTypePerHectare: coverage.includes('ha') ? 1 : 0,
        comment: `${l.applicationStyle}\n\nNB: ${l.notes}`,
      });
    });

    setFlags((f) => ({...f, ai: false}));
  };

  /* ---------------- helpers for display ---------------- */
  const cropName =
    allProduce.find((p) => p.id === program?.produceId)?.name || '';
  const programType = program?.type || 'Fertiliser';

  /* ---------------------------------------------------------------------- */
  /*  render                                                                */
  /* ---------------------------------------------------------------------- */
  return (
    <Box className="create-program">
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
          farmer={farmer}
          program={program}
          cropName={cropName}
          programType={programType}
          onEdit={() =>
            reduxToggleSidePanel(
              true,
              {panelType: ESidePanelView.ADD_PROGRAM, data: program},
              false,
            )
          }
          onSave={handleSave}
        />

        <Box className="line-actions-row">
          <Button
            className="add-line-btn"
            onClick={() =>
              reduxToggleSidePanel(
                true,
                {panelType: ESidePanelView.ADD_PROGRAM_LINE},
                false,
              )
            }
          >
            + Add New Product
          </Button>
          <Button className="auto-create-btn" onClick={handleAI}>
            <FontAwesomeIcon icon={faSparkles} className="ai-icon" />
            AI Autocreate
          </Button>
        </Box>

        {flags.ai ? (
          <Box className="ai-loader-container">
            <Lottie
              options={{
                loop: true,
                autoplay: true,
                animationData,
                rendererSettings: {preserveAspectRatio: 'xMidYMid slice'},
              }}
              height={300}
              width={300}
            />
            <Typography className="ai-loader-message">
              {aiMsgs[aiMsgIdx]}
            </Typography>
          </Box>
        ) : (
          <ProgramLineTable
            lines={programLines || []}
            allProducts={products}
            onEdit={(i) =>
              reduxToggleSidePanel(
                true,
                {
                  panelType: ESidePanelView.EDIT_PROGRAM_LINE,
                  // ――― here: safe-access the element; it will be `undefined`
                  //       until lines are loaded, which is fine.
                  data: {index: i, data: programLines?.[i]},
                },
                false,
              )
            }
            onCopy={(i) => console.log('copy line', i)}
            onRemove={(i) => reduxRemoveCreateProgramLine(i)}
            onMoveUp={(i) => reduxMoveCreateProgramLineUp(i)}
            onMoveDown={(i) => reduxMoveCreateProgramLineDown(i)}
          />
        )}

        <Snackbar
          anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
          open={snack}
          onClose={() => setSnack(false)}
          autoHideDuration={3000}
          message="Program created"
        />
      </Box>
    </Box>
  );
}

/* ====================================================================== */
/*  Summary card                                                          */
/* ====================================================================== */

function ProgramCard(props: {
  farmer?: IFarmer;
  program?: IFarmInputProgramInput;
  cropName: string;
  programType: string;
  onEdit: VoidFunction;
  onSave: VoidFunction;
}) {
  const {farmer, program, cropName, programType, onEdit, onSave} = props;

  /* -------- titles / names -------- */
  const farmName =
    farmer?.farm?.farmName ??
    farmer?.farm?.name ??
    (program as any)?.farmName ??
    '';
  const farmerName =
    farmer && (farmer.name || farmer.surname)
      ? `${farmer.name} ${farmer.surname}`.trim()
      : (program as any)?.farmer?.name
      ? `${(program as any).farmer.name} ${
          (program as any).farmer.surname
        }`.trim()
      : '';
  const farmerDisplay = farmerName || farmName || 'Unknown farmer';

  const headerTitle =
    cropName || programType
      ? `${cropName ? cropName + ' ' : ''}${programType} Program`
      : 'Untitled Program';

  return (
    <Card className="program-card">
      <Box className="status-tag">Draft</Box>
      <Box className="top-row">
        <Typography className="program-name">{headerTitle}</Typography>
        <Box className="program-actions">
          <Button className="edit-program-btn" onClick={onEdit}>
            <FontAwesomeIcon icon={faPenToSquare} className="edit-icon" />
            Edit Program
          </Button>
          <Button className="save-program-btn" onClick={onSave}>
            <FontAwesomeIcon icon={faSave} className="icon-left" />
            Save Program
          </Button>
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Tile title="Farmer" value={farmerDisplay} />
        <Tile title="Field" value={program?.fieldName || 'Field 1'} />
        <Tile title="Crop" value={cropName || '_'} />
        <Tile title="Hectares" value={program?.hectares || '_'} />
        <Tile title="Program type" value={programType} />
        <Tile
          title="Soil details"
          value={
            <Button
              className="view-results-btn"
              onClick={() => {
                const soil = (program as any)?.fieldPolygon?.soilData;
                if (!soil) return alert('No soil data found');
                reduxToggleSidePanel(
                  true,
                  {panelType: ESidePanelView.ADD_SOIL_DATA, data: soil},
                  false,
                );
              }}
            >
              View results
              <FontAwesomeIcon icon={faArrowRight} className="icon-left" />
            </Button>
          }
        />
      </Grid>
    </Card>
  );
}

function Tile({title, value}: {title: string; value?: React.ReactNode}) {
  return (
    <Grid item xs={12} sm={6} md={4} className="program-card-tile">
      <Typography className="tile-title">{title}</Typography>
      <Typography className="tile-value" variant="body1">
        {value}
      </Typography>
    </Grid>
  );
}

export default ProgramCreate;
