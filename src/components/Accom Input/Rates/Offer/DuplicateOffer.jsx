import { useEffect, useState, useCallback } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Typography,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { FloatLabel } from "primereact/floatlabel";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { InputNumber } from "primereact/inputnumber";
import { MultiSelect } from "primereact/multiselect";
import { Checkbox } from "primereact/checkbox";
import { Calendar } from "primereact/calendar";
import { InputNumber as AntdInputNumber } from "antd";
import { TreeSelect } from "primereact/treeselect";

import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";

import ConvertOfferValue from "./ConvertOfferValue";

import { colors } from "../../../../Const";

const DuplicateOffer = ({
  open,
  handleClose,
  form,
  fetchOffer,
  fetchOfferForm,
  showToast,
  toast,
  rowData,
}) => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));
  const ratesheetDateFrom = new Date(ratesheet.ValidFrom);
  const ratesheetDateTo = new Date(ratesheet.ValidTo);

  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errors, setErrors] = useState({
    offerName: false,
    offerCategory: false,
    offerType: false,
    offerValue: false,
    roomType: false,
    occupancy: false,
    travelPeriod: false,
  });

  const [selectedRateSheets, setSelectedRatesheets] = useState({
    [ratesheet.RateSheetId]: true,
  });
  console.log(selectedRateSheets);
  const [offerName, setOfferName] = useState("");
  const [offerDescription, setOfferDescription] = useState("");
  const [offerCategory, setOfferCategory] = useState(null);
  const [clientCategory, setClientCategoy] = useState(1);
  const [offerType, setOfferType] = useState("PERCENTAGE");
  const [value, setValue] = useState(null);
  const [valueMeal, setValueMeal] = useState(null);
  const [mealPlan, setMealPlan] = useState([]);
  const [roomType, setRoomType] = useState([]);
  const [ownRoom, setOwnRoom] = useState({
    all: true,
    adult: 0,
    teen: 0,
    child: 0,
  });
  const [sharing, setSharing] = useState({
    all: true,
    adult: 0,
    teen: 0,
    child: 0,
  });
  const [clientCategoryDetails, setClientCategoryDetails] = useState(null);
  const [combinable, setCombinable] = useState([]);
  const [cumulative, setCumulative] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [bookingPeriods, setBookingPeriods] = useState([]);
  const [bookPeriodType, setBookPeriodType] = useState("NOT");
  const [dayBefore, setDayBefore] = useState(null);
  const [dayAfter, setDayAfter] = useState(null);
  const [minStay, setMinStay] = useState(null);
  const [onLastRate, setOnLastRate] = useState(true);
  const [startingPeriod, setStartingPeriod] = useState(false);
  const [isWeb, setIsWeb] = useState(true);

  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [bookingDateFrom, setBookingDateFrom] = useState(null);
  const [bookingDateTo, setBookingDateTo] = useState(null);
  const [openDialogConvert, setOpenDialogConvert] = useState(false);
  const [isValue, setIsValue] = useState(true);

  useEffect(() => {
    const loadOfferDetails = async () => {
      const offerDetails = await fetchOfferDetails();

      if (!offerDetails) return;

      setOfferName(offerDetails.OfferName);
      setOfferDescription(offerDetails.OfferDescription);
      setOfferCategory(offerDetails.CategoryOffer?.CategoryOfferId);
      setClientCategoy(offerDetails.ClientCategory?.ClientCategoryId);
      setOfferType(offerDetails.OfferType);
      setValue(offerDetails.OfferValue);
      setValueMeal(offerDetails.OfferValueMeal);
      setMealPlan(
        offerDetails.ApplyOnMeal?.map((item) => item.MealPlanId) || []
      );
      setRoomType(offerDetails.RoomType?.map((item) => item.RoomTypeId) || []);
      setCombinable(
        offerDetails.CombinableOffer?.map((item) => item.OfferId) || []
      );
      setCumulative(
        offerDetails.CumulativeOffer?.map((item) => item.OfferId) || []
      );
      setClientCategoryDetails(
        offerDetails.ClientCategoryDetails?.value || null
      );
      setOwnRoom({
        all: offerDetails.ApplyOnBase,
        adult: offerDetails.BaseAdultCount,
        teen: offerDetails.BaseTeenCount,
        child: offerDetails.BaseChildCount,
      });
      setSharing({
        all: offerDetails.ApplyOnBed,
        adult: offerDetails.SharingAdultCount,
        teen: offerDetails.SharingTeenCount,
        child: offerDetails.SharingChildCount,
      });
      setOccupancy(
        offerDetails.Occupancy?.map((item) => item.OccupancyId) || []
      );
      setPeriods(
        offerDetails.TravelPeriod?.map((item) => ({
          ValidFrom: new Date(item.ValidFrom),
          ValidTo: new Date(item.ValidTo),
        })) || []
      );
      setBookingPeriods(
        offerDetails.BookingPeriod?.map((item) => ({
          ValidFrom: new Date(item.ValidFrom),
          ValidTo: new Date(item.ValidTo),
        })) || []
      );
      setBookPeriodType(offerDetails.BookingPeriodType);
      setDayBefore(offerDetails.DayBefore);
      setDayAfter(offerDetails.DayAfter);
      setMinStay(offerDetails.MinStay);
      setOnLastRate(offerDetails.OnLastRate);
      setStartingPeriod(offerDetails.StartingPeriod);
      setIsWeb(offerDetails.IsWeb);
      const initSelected = buildInitSelectedKeys(offerDetails.RateSheets);
      setSelectedRatesheets(initSelected);
    };

    loadOfferDetails();
  }, [rowData]);

  const fetchOfferDetails = async () => {
    setLoadingDetails(true);
    try {
      const response = await axiosInstance.get(`/accom/Offer`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
          OfferId: rowData.OfferId,
        },
      });

      if (response.status === 200) {
        return response.data.offer;
      }
    } catch (error) {
      console.error("Error fetching offer details:", error);
      showToast(toast, "error", "Error", "Failed to fetch offer details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const transformToTreeNodes = (options) => {
    return options.map((ratesheet) => {
      const isSpecificAgency = ratesheet.ratesheetFor === "Specific Agency";

      return {
        key: ratesheet.value,
        label: ratesheet.label,
        selectable: true,
        children: isSpecificAgency
          ? ratesheet.detail.map((country) => ({
              key: `${ratesheet.value}-country-${country.CountryId}`,
              label: country.CountryName,
              selectable: true,
              children: (country.Agencies || []).map((agency) => ({
                key: `${ratesheet.value}-country-${country.CountryId}-agency-${agency.id}`,
                label: agency.name,
                selectable: true,
              })),
            }))
          : ratesheet.detail.map((item) => ({
              key: `for-${ratesheet.value}-${item.id}`,
              label: item.name,
              selectable: true,
            })),
      };
    });
  };

  const treeNodes = transformToTreeNodes(form.rate_sheet.options);

  const buildSelectedRateSheets = (selectedRateSheets, rateSheetOptions) => {
    const grouped = {};

    const allKeys = Object.keys(selectedRateSheets || {});

    for (const key of allKeys) {
      const value = selectedRateSheets[key];

      // Extraire l'ID de ratesheet
      const rateSheetMatch = key.match(/^(\d+)|for-(\d+)/);
      const rateSheetId = rateSheetMatch
        ? parseInt(rateSheetMatch[1] || rateSheetMatch[2])
        : null;
      if (!rateSheetId) continue;

      // Initialisation de grouped
      if (!grouped[rateSheetId]) {
        const original = rateSheetOptions.find((r) => r.value === rateSheetId);
        if (original) {
          grouped[rateSheetId] = {
            value: original.value,
            label: original.label,
            ratesheetFor: original.ratesheetFor,
            detail: [],
          };
        }
      }

      const currentGroup = grouped[rateSheetId];
      const ratesheet = rateSheetOptions.find((r) => r.value === rateSheetId);
      const type = ratesheet?.ratesheetFor;

      // Traitement des clés cochées uniquement
      if (!value.checked) continue;

      if (type === "Specific Agency") {
        const match = key.match(
          new RegExp(`^${rateSheetId}-country-(\\d+)-agency-(\\d+)$`)
        );
        if (match) {
          const countryId = parseInt(match[1]);
          const agencyId = parseInt(match[2]);

          const country = ratesheet.detail.find(
            (c) => c.CountryId === countryId
          );
          if (country) {
            const agency = country.Agencies.find((a) => a.id === agencyId);
            if (
              agency &&
              !currentGroup.detail.some((a) => a.id === agency.id)
            ) {
              currentGroup.detail.push(agency);
            }
          }
        }
      }

      if (type === "Specific Market") {
        const match = key.match(new RegExp(`^for-${rateSheetId}-(\\d+)$`));
        if (match) {
          const countryId = parseInt(match[1]);
          const country = ratesheet.detail.find((c) => c.id === countryId);
          if (
            country &&
            !currentGroup.detail.some((c) => c.id === country.id)
          ) {
            currentGroup.detail.push(country);
          }
        }
      }
    }

    return Object.values(grouped);
  };

  const buildInitSelectedKeys = (rateSheets) => {
    const sel = {};

    rateSheets.forEach((rs) => {
      const rid = rs.value;

      sel[`${rid}`] = { checked: true, partialChecked: false };

      if (rs.ratesheetFor === "Specific Market") {
        rs.detail.forEach((country) => {
          const cid = country.CountryId;
          sel[`${rid}-country-${cid}`] = {
            checked: true,
            partialChecked: false,
          };
          (country.Agencies || []).forEach((agency) => {
            sel[`${rid}-country-${cid}-agency-${agency.id}`] = {
              checked: true,
              partialChecked: false,
            };
          });
        });
      }

      if (rs.ratesheetFor === "Specific Agency") {
        rs.detail.forEach((country) => {
          const cid = country.id;
          sel[`for-${rid}-${cid}`] = { checked: true, partialChecked: false };
        });
      }
    });

    return sel;
  };

  const handleAddPeriod = () => {
    if (dateFrom && dateTo) {
      setPeriods([
        ...periods,
        {
          ValidFrom: dateFrom,
          ValidTo: dateTo,
        },
      ]);
      setDateFrom(ratesheetDateFrom);
      setDateTo(ratesheetDateTo);
    }
  };

  const handleRemovePeriod = (index) => {
    setPeriods(periods.filter((_, i) => i !== index));
  };

  const handleAddBookingPeriod = () => {
    if (bookingDateFrom && bookingDateTo) {
      setBookingPeriods([
        ...bookingPeriods,
        {
          ValidFrom: bookingDateFrom,
          ValidTo: bookingDateTo,
        },
      ]);
      setBookingDateFrom(ratesheetDateFrom);
      setBookingDateTo(ratesheetDateTo);
    }
  };

  const handleRemoveBookingPeriod = (index) => {
    setBookingPeriods(bookingPeriods.filter((_, i) => i !== index));
  };

  const handleDuplicate = async () => {
    setLoading(true);

    const ratesheet_selected = buildSelectedRateSheets(
      selectedRateSheets,
      form.rate_sheet.options
    );

    const newError = {
      offerName: !offerName,
      offerCategory: !offerCategory,
      offerDescription: !offerDescription,
      offerType: !offerType,
      offerValue: !value,
      offerValueMeal: !valueMeal,
      roomType: !roomType || roomType.length === 0,
      occupancy: !occupancy || occupancy.length === 0,
      travelPeriod: !periods || periods.length === 0,
      selectedRateSheets: ratesheet_selected.length === 0,
    };
    setErrors(newError);

    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const formatPeriods = periods.map((period) => ({
      ValidFrom: formatDate(period.ValidFrom),
      ValidTo: formatDate(period.ValidTo),
    }));

    const formatBookingPeriods = bookingPeriods.map((period) => ({
      ValidFrom: formatDate(period.ValidFrom),
      ValidTo: formatDate(period.ValidTo),
    }));

    const offerData = {
      rate_sheets: ratesheet_selected,
      category_offer: offerCategory,
      client_category: clientCategory,
      name_offer: offerName,
      description_offer: offerDescription,
      type_offer: offerType,
      value_offer: value,
      meal_value_offer: valueMeal,
      travel_period: formatPeriods,
      booking_period: formatBookingPeriods,
      day_before: dayBefore,
      day_after: dayAfter,
      booking_period_type: bookPeriodType,
      min_stay: minStay || 1,
      starting_period: startingPeriod,
      combinable_offer: combinable,
      cumulative_offer: cumulative,
      room_type: roomType,
      occupancy: occupancy,
      applicable_mealplan: mealPlan,
      on_last_rate: onLastRate,
      client_category_logic: clientCategoryDetails,
      apply_on_base: ownRoom.all,
      apply_on_bed: sharing.all,
      adult_count: ownRoom.adult,
      teen_count: ownRoom.teen,
      child_count: ownRoom.child,
      sh_adult_count: sharing.adult,
      sh_teen_count: sharing.teen,
      sh_child_count: sharing.child,
      is_web: isWeb,
    };

    try {
      const response = await axiosInstance.post(`/accom/Offer`, offerData);
      if (response.status === 201) {
        const controller = new AbortController();
        await fetchOffer(controller);
        await fetchOfferForm();
        showToast(toast, "success", "Success", "Offer Created");
        handleClose();
      } else {
        showToast(toast, "error", response.data.details);
      }
    } catch (error) {
      console.error(
        "Error:",
        error.response ? error.response.data.details : error.message
      );
      showToast(
        toast,
        "error",
        error.response ? error.response.data.details : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingDetails) {
    return (
      <Dialog
        header="Loading Offer Details..."
        visible={open}
        style={{ width: "300px" }}
        onHide={handleClose}
      >
        <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
          Loading...
        </Box>
      </Dialog>
    );
  }

  return (
    <Dialog
      header={
        <span>
          Duplicate Offer
          <span style={{ color: colors.unable, fontSize: "20px" }}></span>
        </span>
      }
      visible={open}
      style={{ display: "flex", width: "80%", height: "85%" }}
      onHide={handleClose}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box className="RateSheets">
          <TreeSelect
            value={selectedRateSheets}
            onChange={(e) => setSelectedRatesheets(e.value)}
            options={treeNodes}
            placeholder="Select Ratesheet"
            optionLabel="label"
            selectionMode="checkbox"
            display="chip"
            filter
            metaKeySelection={false}
            style={{
              width: "100%",
              height: "40px",
              border: errors.offerCategory ? `1px solid ${colors.alert}` : ``,
            }}
          />
        </Box>
        <Box className="General" sx={{ display: "flex", gap: 3 }}>
          <Box
            className="MetaInfo"
            sx={{
              border: "1px solid #ccc",
              p: 2,
              borderRadius: "8px",
              width: "73%",
            }}
          >
            <Typography variant="h6" sx={{ color: colors.primary }}>
              General Detail
            </Typography>
            <Box
              className="row1"
              sx={{ display: "flex", mt: 3, mb: 2, gap: 3 }}
            >
              <FloatLabel>
                <InputText
                  id="offer name"
                  style={{
                    width: "33rem",
                    border: errors.offerName ? `1px solid ${colors.alert}` : ``,
                  }}
                  value={offerName}
                  onChange={(e) => setOfferName(e.target.value.toUpperCase())}
                />
                <label htmlFor="offerName">Offer Name</label>
              </FloatLabel>
              <FloatLabel style={{ width: "100%" }}>
                <Dropdown
                  filter
                  value={offerCategory}
                  onChange={(e) => setOfferCategory(e.value)}
                  options={form.category_offer.options}
                  optionLabel="label"
                  checkmark={true}
                  highlightOnSelect={false}
                  style={{
                    width: "100%",
                    border: errors.offerCategory
                      ? `1px solid ${colors.alert}`
                      : ``,
                  }}
                />
                <label htmlFor="offerCategory">Offer Category</label>
              </FloatLabel>
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gap: 6,
                alignItems: "center",
              }}
            >
              <InputTextarea
                value={offerDescription}
                onChange={(e) => setOfferDescription(e.target.value)}
                placeholder="Description"
                rows={3}
                cols={95}
                style={{
                  border: errors.offerDescription
                    ? `1px solid ${colors.alert}`
                    : ``,
                }}
              />
              <Box>
                <Checkbox
                  style={{ marginRight: 4 }}
                  inputId="is_web"
                  checked={isWeb}
                  onChange={(e) => setIsWeb(e.checked)}
                />
                <label htmlFor="is_web">Is Web</label>
              </Box>
            </Box>
          </Box>
          <Box
            className="Value"
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
              border: "1px solid #ccc",
              p: 2,
              borderRadius: "8px",
              width: "25%",
            }}
          >
            <Typography variant="h6" sx={{ color: colors.primary }}>
              Value Detail
            </Typography>
            <FloatLabel>
              <Dropdown
                value={offerType}
                onChange={(e) => setOfferType(e.value)}
                options={form.type_offer.options}
                optionLabel="label"
                checkmark={true}
                highlightOnSelect={false}
                style={{ width: "100%" }}
              />
              <label htmlFor="offeType">Offer Type</label>
            </FloatLabel>
            {offerType != "GIFT" && (
              <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
                <FloatLabel>
                  <InputNumber
                    inputId="integeronly"
                    value={value}
                    onValueChange={(e) => setValue(e.value)}
                    style={{
                      border: errors.offerValue
                        ? `1px solid ${colors.alert}`
                        : ``,
                    }}
                  />
                  <label htmlFor="offerBaseValue">Room Offer Value</label>
                </FloatLabel>
                <IconButton
                  onClick={() => {
                    setIsValue(true);
                    setOpenDialogConvert(true);
                  }}
                  size="small"
                >
                  <CompareArrowsIcon />
                </IconButton>
              </Box>
            )}
            {offerType === "PERCENTAGE" && (
              <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
                <FloatLabel>
                  <InputNumber
                    inputId="integeronly"
                    value={valueMeal}
                    onValueChange={(e) => setValueMeal(e.value)}
                    style={{
                      border: errors.offerValueMeal
                        ? `1px solid ${colors.alert}`
                        : ``,
                    }}
                  />
                  <label htmlFor="offerMealValue">Meal Offer Value</label>
                </FloatLabel>
                <IconButton
                  onClick={() => {
                    setIsValue(false);
                    setOpenDialogConvert(true);
                  }}
                  size="small"
                >
                  <CompareArrowsIcon />
                </IconButton>
              </Box>
            )}
            {offerType == "NIGHT" && (
              <Box>
                <Checkbox
                  inputId="on_last_rate"
                  checked={onLastRate}
                  onChange={(e) => setOnLastRate(e.checked)}
                />
                <label htmlFor="on_last_rate">On Last Rate</label>
              </Box>
            )}
          </Box>
        </Box>
        <Box
          className="TravelPeriod"
          sx={{
            border: "1px solid #ccc",
            p: 2,
            borderRadius: "8px",
            width: "100%",
          }}
        >
          <Typography variant="h6" sx={{ color: colors.primary }}>
            Travel Periods
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}>
            <Calendar
              value={dateFrom}
              onChange={(e) => setDateFrom(e.value)}
              showIcon
              dateFormat="dd/mm/yy"
              placeholder="Date Start"
              viewDate={
                new Date(ratesheetDateFrom) > new Date()
                  ? new Date(ratesheetDateFrom)
                  : new Date()
              }
              style={{
                border: errors.travelPeriod ? `1px solid ${colors.alert}` : "",
              }}
            />
            <Calendar
              value={dateTo}
              onChange={(e) => setDateTo(e.value)}
              showIcon
              dateFormat="dd/mm/yy"
              placeholder="Date End"
              viewDate={
                new Date(
                  Math.max(
                    new Date(ratesheetDateFrom).getTime(),
                    new Date().getTime(),
                    new Date(dateFrom).getTime()
                  )
                )
              }
              style={{
                border: errors.travelPeriod ? `1px solid ${colors.alert}` : "",
              }}
            />
            <IconButton
              onClick={handleAddPeriod}
              sx={{ backgroundColor: colors.primary, color: "#fff" }}
            >
              <AddIcon />
            </IconButton>
          </Box>
          <List sx={{ width: "100%", mt: 2 }}>
            {periods.map((period, index) => (
              <ListItem
                key={index}
                sx={{
                  borderBottom: "1px solid #ddd",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <ListItemText
                  primary={`From: ${period.ValidFrom.toLocaleDateString(
                    "fr-FR"
                  )} - To: ${period.ValidTo.toLocaleDateString("fr-FR")}`}
                />
                <IconButton
                  onClick={() => handleRemovePeriod(index)}
                  sx={{ color: "red" }}
                >
                  <ClearIcon />
                </IconButton>
              </ListItem>
            ))}
          </List>
        </Box>
        <Box
          className="CombinableAndCumulative"
          sx={{ display: "flex", gap: 2 }}
        >
          <Box
            className="Combinable"
            sx={{
              border: "1px solid #ccc",
              p: 2,
              borderRadius: "8px",
              width: "50%",
            }}
          >
            <Typography variant="h6" sx={{ color: colors.primary }}>
              Combinable Offer
            </Typography>
            <MultiSelect
              style={{ width: "100%" }}
              value={combinable}
              filter
              onChange={(e) => setCombinable(e.value)}
              options={form.combinable_offer.options}
              optionLabel="label"
              placeholder="Select Combinable offers"
            />
          </Box>
          <Box
            className="Cumulative"
            sx={{
              border: "1px solid #ccc",
              p: 2,
              borderRadius: "8px",
              width: "50%",
            }}
          >
            <Typography variant="h6" sx={{ color: colors.primary }}>
              Cumulative Offer
            </Typography>
            <MultiSelect
              style={{ width: "100%" }}
              value={cumulative}
              filter
              onChange={(e) => setCumulative(e.value)}
              options={form.cumulative_offer.options}
              optionLabel="label"
              placeholder="Select Cumulative offers"
            />
          </Box>
        </Box>
        <Box
          className="Conditions"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            border: "1px solid #ccc",
            p: 2,
            borderRadius: "8px",
          }}
        >
          <Typography variant="h6" sx={{ color: colors.primary, mb: 3 }}>
            Conditions
          </Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Box sx={{ width: "25%" }}>
              <FloatLabel>
                <Dropdown
                  value={clientCategory}
                  onChange={(e) => setClientCategoy(e.value)}
                  options={form.client_category.options}
                  optionLabel="label"
                  checkmark={true}
                  highlightOnSelect={false}
                  style={{ width: "100%" }}
                />
                <label htmlFor="ClientCategory">Client Category</label>
              </FloatLabel>
            </Box>
            <Box sx={{ width: "75%" }}>
              <MultiSelect
                className="RoomType"
                value={roomType}
                onChange={(e) => setRoomType(e.value)}
                options={form.room_type.options}
                optionLabel="label"
                placeholder="Select Room Type"
                style={{
                  width: "100%",
                  border: errors.roomType ? `1px solid ${colors.alert}` : "",
                }}
              />
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            <MultiSelect
              className="Occupancy"
              style={{
                width: "50%",
                border: errors.occupancy ? `1px solid ${colors.alert}` : "",
              }}
              value={occupancy}
              onChange={(e) => setOccupancy(e.value)}
              options={form.occupancy.options}
              optionLabel="label"
              placeholder="Select Occupancy"
            />
            <MultiSelect
              className="MealPlan"
              style={{ width: "50%" }}
              value={mealPlan}
              onChange={(e) => setMealPlan(e.value)}
              options={form.applicable_mealplan.options}
              optionLabel="label"
              placeholder="Select Meal plan"
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, mt: 2, alignItems: "center" }}>
            <FloatLabel>
              <InputNumber
                inputId="integeronly"
                value={minStay}
                onValueChange={(e) => setMinStay(e.value)}
              />
              <label htmlFor="minStay">Minimum Stay</label>
            </FloatLabel>
            <Box>
              <Checkbox
                style={{ marginRight: 4 }}
                inputId="starting_period"
                checked={startingPeriod}
                onChange={(e) => setStartingPeriod(e.checked)}
              />
              <label htmlFor="starting_period">Starting Period</label>
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Box
              className="RequiredPax"
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                border: "1px solid #ccc",
                p: 2,
                borderRadius: "8px",
                width: "50%",
              }}
            >
              <Typography variant="h6" sx={{ color: colors.primary }}>
                Required Pax Type
              </Typography>
              <Dropdown
                value={clientCategoryDetails}
                onChange={(e) => setClientCategoryDetails(e.value)}
                options={form.client_category_logic.options}
                optionLabel="label"
                placeholder="Select a Required Pax"
              />
            </Box>
            <Box
              className="ApplyOn"
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1,
                border: "1px solid #ccc",
                p: 2,
                borderRadius: "8px",
                width: "50%",
              }}
            >
              <Typography variant="h6" sx={{ color: colors.primary }}>
                Apply On
              </Typography>
              <Box
                className="OwnRoom"
                sx={{ display: "flex", gap: 5, mb: 2, alignItems: "center" }}
              >
                <Typography variant="h8" sx={{ width: "90px" }}>
                  Own Room:
                </Typography>
                <div>
                  <Checkbox
                    style={{ marginRight: 4 }}
                    checked={ownRoom.all}
                    onChange={(e) => setOwnRoom({ ...ownRoom, all: e.checked })}
                  />
                  <label htmlFor={`ownRoom_all`}>All</label>
                </div>
                {!ownRoom.all && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "row",
                      gap: 2,
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <label htmlFor={`ownRoom_adult`}>Adult </label>
                      <AntdInputNumber
                        min={0}
                        max={20}
                        defaultValue={ownRoom.adult}
                        onChange={(e) =>
                          setOwnRoom({ ...ownRoom, adult: e || 0 })
                        }
                        style={{ marginRight: "4px" }}
                      />
                    </div>
                    <div>
                      <label htmlFor={`ownRoom_adult`}>Teen </label>
                      <AntdInputNumber
                        min={0}
                        max={20}
                        defaultValue={ownRoom.teen}
                        onChange={(e) =>
                          setOwnRoom({ ...ownRoom, teen: e || 0 })
                        }
                        style={{ marginRight: "4px" }}
                      />
                    </div>
                    <div>
                      <label htmlFor={`ownRoom_adult`}>Child </label>
                      <AntdInputNumber
                        min={0}
                        max={20}
                        defaultValue={ownRoom.child}
                        onChange={(e) =>
                          setOwnRoom({ ...ownRoom, child: e || 0 })
                        }
                        style={{ marginRight: "4px" }}
                      />
                    </div>
                  </Box>
                )}
              </Box>
              <Box
                className="Sharing"
                sx={{ display: "flex", gap: 5, alignItems: "center" }}
              >
                <Typography variant="h8" sx={{ width: "90px" }}>
                  Sharing:
                </Typography>
                <div>
                  <Checkbox
                    style={{ marginRight: 4 }}
                    checked={sharing.all}
                    onChange={(e) => setSharing({ ...sharing, all: e.checked })}
                  />
                  <label htmlFor={`ownRoom_all`}>All</label>
                </div>
                {!sharing.all && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "row",
                      gap: 2,
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <label htmlFor={`sharing_adult`}>Adult </label>
                      <AntdInputNumber
                        min={0}
                        max={20}
                        defaultValue={sharing.adult}
                        onChange={(e) =>
                          setOwnRoom({ ...sharing, adult: e || 0 })
                        }
                        style={{ marginRight: "4px" }}
                      />
                    </div>
                    <div>
                      <label htmlFor={`sharing_adult`}>Teen </label>
                      <AntdInputNumber
                        min={0}
                        max={20}
                        defaultValue={sharing.teen}
                        onChange={(e) =>
                          setSharing({ ...sharing, teen: e || 0 })
                        }
                        style={{ marginRight: "4px" }}
                      />
                    </div>
                    <div>
                      <label htmlFor={`sharing_adult`}>Child</label>
                      <AntdInputNumber
                        min={0}
                        max={20}
                        defaultValue={sharing.child}
                        onChange={(e) =>
                          setSharing({ ...sharing, child: e || 0 })
                        }
                        style={{ marginRight: "4px" }}
                      />
                    </div>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
            <Box
              className="BookingPeriod"
              sx={{
                border: "1px solid #ccc",
                p: 2,
                borderRadius: "8px",
                width: "50%",
              }}
            >
              <Typography variant="h6" sx={{ color: colors.primary }}>
                Booking Periods
              </Typography>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}
              >
                <Calendar
                  value={bookingDateFrom}
                  onChange={(e) => setBookingDateFrom(e.value)}
                  showIcon
                  dateFormat="dd/mm/yy"
                  placeholder="Date Start"
                  viewDate={
                    new Date(ratesheetDateFrom) > new Date()
                      ? new Date(ratesheetDateFrom)
                      : new Date()
                  }
                  style={{
                    border: errors.travelPeriod
                      ? `1px solid ${colors.alert}`
                      : "",
                  }}
                />
                <Calendar
                  value={bookingDateTo}
                  onChange={(e) => setBookingDateTo(e.value)}
                  showIcon
                  dateFormat="dd/mm/yy"
                  placeholder="Date End"
                  viewDate={
                    new Date(
                      Math.max(
                        new Date(ratesheetDateFrom).getTime(),
                        new Date().getTime(),
                        new Date(bookingDateFrom).getTime()
                      )
                    )
                  }
                  style={{
                    border: errors.travelPeriod
                      ? `1px solid ${colors.alert}`
                      : "",
                  }}
                />
                <IconButton
                  onClick={handleAddBookingPeriod}
                  sx={{ backgroundColor: colors.primary, color: "#fff" }}
                >
                  <AddIcon />
                </IconButton>
              </Box>
              <List sx={{ width: "100%", mt: 2 }}>
                {bookingPeriods.map((period, index) => (
                  <ListItem
                    key={index}
                    sx={{
                      borderBottom: "1px solid #ddd",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <ListItemText
                      primary={`From: ${period.ValidFrom.toLocaleDateString(
                        "fr-FR"
                      )} - To: ${period.ValidTo.toLocaleDateString("fr-FR")}`}
                    />
                    <IconButton
                      onClick={() => handleRemoveBookingPeriod(index)}
                      sx={{ color: "red" }}
                    >
                      <ClearIcon />
                    </IconButton>
                  </ListItem>
                ))}
              </List>
            </Box>
            <Box
              className="Days"
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                border: "1px solid #ccc",
                p: 2,
                borderRadius: "8px",
                width: "60%",
              }}
            >
              <Typography variant="h6" sx={{ color: colors.primary }}>
                Days
              </Typography>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "50%" }}>
                  <FloatLabel>
                    <Dropdown
                      value={bookPeriodType}
                      onChange={(e) => setBookPeriodType(e.value)}
                      options={form.booking_period_type.options}
                      optionLabel="label"
                      checkmark={true}
                      highlightOnSelect={false}
                      style={{ width: "100%" }}
                    />
                    <label htmlFor="DayConditionType">Day Condition Type</label>
                  </FloatLabel>
                </Box>
                {(bookPeriodType === "DAY_RANGE" ||
                  bookPeriodType === "DAY_BEFORE") && (
                  <FloatLabel>
                    <InputNumber
                      inputId="integeronly"
                      value={dayBefore}
                      onValueChange={(e) => setDayBefore(e.value)}
                    />
                    <label htmlFor="day_before">Day Before</label>
                  </FloatLabel>
                )}
                {(bookPeriodType === "DAY_RANGE" ||
                  bookPeriodType === "DAY_AFTER") && (
                  <FloatLabel>
                    <InputNumber
                      inputId="integeronly"
                      value={dayAfter}
                      onValueChange={(e) => setDayAfter(e.value)}
                    />
                    <label htmlFor="day_after">Day After</label>
                  </FloatLabel>
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          padding: 2,
        }}
      >
        <Button
          variant="contained"
          sx={{ backgroundColor: colors.success, mt: 2 }}
          onClick={handleDuplicate}
          loading={loading}
        >
          Save
        </Button>
      </Box>
      <ConvertOfferValue
        openDialogConvert={openDialogConvert}
        setOpenDialogConvert={setOpenDialogConvert}
        value={isValue ? value : valueMeal}
        setValue={isValue ? setValue : setValueMeal}
      />
    </Dialog>
  );
};

export default DuplicateOffer;
