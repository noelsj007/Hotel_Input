/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Input,
  InputLabel,
  InputAdornment,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Typography,
  IconButton,
} from "@mui/material";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { MultiSelect } from "primereact/multiselect";
import { FloatLabel } from "primereact/floatlabel";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { TreeSelect } from "primereact/treeselect";
import { Select as AntSelect } from "antd";
import { InputText } from "primereact/inputtext";
import { FileUpload } from "primereact/fileupload";
import { Checkbox } from "primereact/checkbox";

import CloseIcon from "@mui/icons-material/Close";

import AgenciesTooltip from "./AgencyTooltip";

import { colors } from "../../../../Const";
import { de_formatDate } from "../../../../Helper";

export default function CreateRateSheet({
  hotelId,
  setRateSheet,
  form,
  fetchData,
  showToast,
  toast,
  onNext,
  inputMode,
  setInputMode,
  setRates,
  setRoomTypes,
  cardIds,
  setCardIds,
  setSharingRate,
  uploadedFile,
  setUploadedFile,
}) {
  const today = new Date();
  const rateSheetMap = { all: 0, country: 1, agency: 2 };
  const [loading, setLoading] = useState(false);
  const [selectAll, setSelectAll] = useState(false);

  const [labelRatesheet, setLabelRatesheet] = useState(null);

  const [markup, setMarkup] = useState(null);

  const [validFrom, setValidFrom] = useState(null);
  const [validTo, setValidTo] = useState(null);

  const [rateSheetFor, setRateSheetFor] = useState("all");
  const [selectedCountries, setSelectedCountries] = useState({});

  const [selectedAgenciesGroup, setSelectedAgenciesGroup] = useState([]);
  const [selectedAgencies, setSelectedAgencies] = useState([]);
  const [allSelectedAgencies, setAllSelectedAgencies] = useState([]);

  const [cancellationType, setCancellationType] = useState("HIGHEST");

  const [currencyClaim, setCurrencyClaim] = useState(null);
  const [currencyCost, setCurrencyCost] = useState(null);

  const [extendMarkup, setExtendMarkup] = useState(null);
  const [extendValidFrom, setExtendValidFrom] = useState(null);
  const [extendValidTo, setExtendValidTo] = useState(null);
  const [extendCutOff, setExtendCutOff] = useState(null);

  const [isWeb, setIsWeb] = useState(true);

  const countryTreeData = form.country.options.map((group) => ({
    key: `group-${group.CountryGroupId}`,
    label: group.CountryGroup,
    selectable: true,
    children: group.Countries.map((country) => ({
      key: String(country.id_country),
      label: country.name,
      data: country,
    })),
  }));

  const agencyOptions = form?.agency?.options || [];

  const agencyGrouping =
    form?.agency_group?.options?.map((group) => ({
      key: `group-${group.GroupingAgencyId}`,
      label: group.GroupingAgencyName,
      selectable: true,
      children:
        group.Agencies?.map((agency) => ({
          key: String(agency.id_agency),
          label: agency.name,
          data: agency,
          selectable: true,
        })) || [],
    })) || [];

  useEffect(() => {
    const idList = Object.keys(selectedAgenciesGroup)
      .filter((key) => !isNaN(parseInt(key)))
      .map((key) => parseInt(key));

    const allSelected = [...(idList || []), ...(selectedAgencies || [])];

    const uniqueSelected = [...new Set(allSelected)];
    setAllSelectedAgencies(uniqueSelected);
  }, [selectedAgenciesGroup, selectedAgencies]);

  const handleSave = async () => {
    setLoading(true);

    const countries_ids = Object.keys(selectedCountries)
      .filter((key) => !isNaN(key))
      .map((key) => parseInt(key, 10));

    const payload = {
      hotel_id: hotelId,
      label: labelRatesheet,
      markup: Number(markup || 0),
      valid_from: de_formatDate(validFrom),
      valid_to: de_formatDate(validTo),
      RateSheetfor: rateSheetMap[rateSheetFor],
      country_ids: countries_ids.length > 0 ? countries_ids : [],
      agency_ids: allSelectedAgencies,
      cancellation_type: cancellationType,
      currency_claim: currencyClaim,
      currency_cost: currencyCost,
      extended_markup: extendMarkup,
      extended_markup_valid_from: de_formatDate(extendValidFrom),
      extended_markup_valid_to: de_formatDate(extendValidTo),
      extended_markup_cutoff: de_formatDate(extendCutOff),
      card_ids: inputMode == "API" ? cardIds : null,
      auto_input: inputMode == "API" ? true : false,
      is_web: isWeb,
    };

    try {
      const response = await axiosInstance.post("/accom/Ratesheet", payload);
      if (response.status === 201) {
        setRateSheet(response.data.ratesheet);
        if (inputMode === "API") {
          setRates(response.data.rates);
          setRoomTypes(response.data.room_type_option);
        } else if (inputMode === "RatesheetReader") {
          const formData = new FormData();
          formData.append("rates_file", uploadedFile);

          const responseReader = await axiosInstance.post(
            "/accom/ExtractRateSheet",
            formData,
            {
              params: {
                HotelId: hotelId,
              },
            }
          );
          if (responseReader.status === 200) {
            setRates(responseReader.data.rooms);
            setSharingRate(responseReader.data.supplement);
          }
        }
        showToast(toast, "success", "Success", "RateSheet created");
        onNext();
        const controller = new AbortController();
        await fetchData(controller);
      } else {
        showToast(toast, "error", "Error", response.data.details);
      }
    } catch (error) {
      showToast(
        toast,
        "error",
        "Error",
        error.response ? error.response.data.details : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <Box
        className="AutoInput"
        sx={{ display: "flex", flexDirection: "column", gap: 3, width: "33%" }}
      >
        <Typography variant="h6">Input Mode</Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "coloumn",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <ToggleButtonGroup
            color="primary"
            value={inputMode}
            exclusive
            onChange={(e, newValue) => {
              if (newValue !== null) setInputMode(newValue);
            }}
            aria-label="Platform"
          >
            <ToggleButton value="Manuel">Manuel Input</ToggleButton>
            <ToggleButton value="API">API Input</ToggleButton>
            <ToggleButton value="RatesheetReader">
              Rate Sheet Reader
            </ToggleButton>
          </ToggleButtonGroup>
          {inputMode === "API" && (
            <AntSelect
              mode="tags"
              style={{ minWidth: "50%" }}
              placeholder="Enter Card Ids"
              value={cardIds}
              onChange={(values) => {
                const nums = values
                  .map((v) => parseInt(v))
                  .filter((v) => !isNaN(v));
                setCardIds(nums);
              }}
            />
          )}
          {inputMode === "RatesheetReader" && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                minWidth: "50%",
              }}
            >
              {!uploadedFile ? (
                <FileUpload
                  name="file"
                  accept=".xlsx,.xls,.pdf"
                  mode="basic"
                  auto
                  chooseLabel="Upload your Rate Sheet"
                  customUpload
                  uploadHandler={(event) => {
                    const file = event.files[0];
                    setUploadedFile(file);
                  }}
                  style={{ flex: 1 }}
                />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    padding: "8px 12px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    backgroundColor: "#f5f5f5",
                    flex: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ flex: 1 }}>
                    {uploadedFile.name}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setUploadedFile(null)}
                    sx={{ color: colors.alert }}
                    title="Remove file"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
        }}
      >
        <Box>
          <Typography variant="h6">Label</Typography>
          <InputText
            value={labelRatesheet}
            onChange={(e) => setLabelRatesheet(e.target.value)}
          />
        </Box>
        <Box sx={{ mt: 3 }}>
          <Checkbox
            style={{ marginRight: 4 }}
            checked={isWeb}
            onChange={(e) => setIsWeb(e.checked)}
          />
          <label htmlFor="IsWeb">Is Web</label>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-end",
          gap: 2,
        }}
      >
        <Box
          className="CancellationType"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            width: "50%",
          }}
        >
          <Typography variant="h6">Cancellation Type</Typography>
          <FloatLabel>
            <label>Select a Cancellation Type</label>
            <Dropdown
              value={cancellationType}
              onChange={(e) => setCancellationType(e.value)}
              options={form?.cancellation_type?.options || []}
              optionLabel="label"
              checkmark
              highlightOnSelect={false}
              style={{ width: "100%" }}
            />
          </FloatLabel>
        </Box>
        <Box
          className="MarkupClaimCost"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            width: "50%",
          }}
        >
          <Typography variant="h6">Markup Cost to Claim</Typography>
          <FormControl variant="standard">
            <InputLabel htmlFor="markup-input">Markup Cost to Claim</InputLabel>
            <Input
              id="markup-input"
              endAdornment={<InputAdornment position="end">%</InputAdornment>}
              type="number"
              value={markup}
              onChange={(e) => setMarkup(e.target.value)}
              inputProps={{ max: 100 }}
            />
          </FormControl>
        </Box>
      </Box>
      <Box
        className="Validity"
        sx={{ display: "flex", flexDirection: "column" }}
      >
        <Typography variant="h6">Rate Sheet Validity</Typography>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 3 }}>
          <Calendar
            value={validFrom}
            onChange={(e) => setValidFrom(e.value)}
            showIcon
            dateFormat="dd/mm/yy"
            placeholder="Start of the RateSheet"
            style={{ width: "50%" }}
            minDate={today}
          />
          <Calendar
            value={validTo}
            onChange={(e) => setValidTo(e.value)}
            showIcon
            dateFormat="dd/mm/yy"
            placeholder="End of the RateSheet"
            style={{ width: "50%" }}
            minDate={new Date(validFrom)}
          />
        </Box>
      </Box>

      <Box
        className="RateSheeFor"
        sx={{ display: "flex", flexDirection: "column" }}
      >
        <Typography variant="h6">Rate Sheet For</Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
          }}
        >
          <RadioGroup
            row
            value={rateSheetFor}
            onChange={(e) => setRateSheetFor(e.target.value)}
          >
            <FormControlLabel
              value="all"
              control={<Radio />}
              label="All Market"
            />
            <FormControlLabel
              value="country"
              control={<Radio />}
              label="Specific Country"
            />
            <FormControlLabel
              value="agency"
              control={<Radio />}
              label="Specific Agency"
            />
          </RadioGroup>
        </Box>

        {rateSheetFor === "country" && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography variant="body2">Countries</Typography>
            <TreeSelect
              value={selectedCountries}
              onChange={(e) => setSelectedCountries(e.value)}
              options={countryTreeData}
              placeholder="Select countries"
              selectionMode="checkbox"
              // display="chip"
              filter
              showClear
              metaKeySelection={false}
            />
          </Box>
        )}

        {rateSheetFor === "agency" && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Typography variant="body2">Agencies</Typography>
              <AgenciesTooltip
                selectedAgencies={allSelectedAgencies}
                agencyOptions={agencyOptions}
              />
            </Box>
            <Box sx={{ display: "flex", flexDirection: "row", gap: 1 }}>
              <MultiSelect
                style={{ width: "50%" }}
                value={selectedAgencies}
                filter
                options={agencyOptions}
                onChange={(e) => {
                  setSelectedAgencies(e.value);
                  setSelectAll(e.value.length === agencyOptions.length);
                }}
                selectAll={selectAll}
                onSelectAll={(e) => {
                  const newVal = e.checked
                    ? agencyOptions.map((opt) => opt.value)
                    : [];
                  setSelectedAgencies(newVal);
                  setSelectAll(e.checked);
                }}
                virtualScrollerOptions={{ itemSize: 43 }}
                placeholder="Select Agencies"
                display="chip"
              />
              <TreeSelect
                style={{ width: "50%" }}
                value={selectedAgenciesGroup}
                onChange={(e) => setSelectedAgenciesGroup(e.value)}
                options={agencyGrouping}
                placeholder="Select Group of Agencies"
                selectionMode="checkbox"
                display="chip"
                filter
                showClear
                metaKeySelection={false}
              />
            </Box>
          </Box>
        )}
      </Box>

      <Box
        className="Currnecy"
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
      >
        <Typography variant="h6">Currency</Typography>
        <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
          <FloatLabel style={{ width: "50%" }}>
            <label>Select a Currency Claim</label>
            <Dropdown
              value={currencyClaim}
              onChange={(e) => setCurrencyClaim(e.value)}
              options={form?.currency_claim?.options || []}
              optionLabel="label"
              checkmark
              highlightOnSelect={false}
              style={{ width: "100%" }}
            />
          </FloatLabel>
          <FloatLabel style={{ width: "50%" }}>
            <label>Select a Currency Cost</label>
            <Dropdown
              value={currencyCost}
              onChange={(e) => setCurrencyCost(e.value)}
              options={form?.currency_cost?.options || []}
              optionLabel="label"
              checkmark
              highlightOnSelect={false}
              style={{ width: "100%" }}
            />
          </FloatLabel>
        </Box>
      </Box>

      <Box
        className="ExtendMarkup"
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <Typography variant="h6">Markup for the next year</Typography>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
          <FormControl variant="standard">
            <InputLabel htmlFor="extend-markup-input">
              Markup for next year
            </InputLabel>
            <Input
              id="extend-markup-input"
              endAdornment={<InputAdornment position="end">%</InputAdornment>}
              type="number"
              value={extendMarkup}
              onChange={(e) => setExtendMarkup(e.target.value)}
              inputProps={{ max: 100 }}
            />
          </FormControl>
          <Calendar
            value={extendCutOff}
            onChange={(e) => setExtendCutOff(e.value)}
            showIcon
            dateFormat="dd/mm/yy"
            placeholder="Cut Off Date of the Markup of Tariff"
            minDate={validFrom}
            style={{ width: "85%" }}
          />
        </Box>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
          <Calendar
            value={extendValidFrom}
            onChange={(e) => setExtendValidFrom(e.value)}
            showIcon
            dateFormat="dd/mm/yy"
            placeholder="Start of the Markup of Tariff"
            minDate={today}
            style={{ width: "50%" }}
          />
          <Calendar
            value={extendValidTo}
            onChange={(e) => setExtendValidTo(e.value)}
            showIcon
            dateFormat="dd/mm/yy"
            placeholder="End of the Markup of Tariff"
            minDate={validFrom}
            style={{ width: "50%" }}
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          sx={{ backgroundColor: colors.success }}
          onClick={handleSave}
          loading={loading}
        >
          Save & Next
        </Button>
      </Box>
    </Box>
  );
}
