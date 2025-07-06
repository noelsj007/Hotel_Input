/* eslint-disable react/prop-types */
import { useState, useEffect } from "react"; 

import { Dialog } from "primereact/dialog";
import { InputNumber } from "primereact/inputnumber"; 
import { Box, Button, Typography } from "@mui/material";
import RemoveIcon from '@mui/icons-material/Remove';
import DragHandleIcon from '@mui/icons-material/DragHandle';

const ConvertOfferValue = ({ openDialogConvert, setOpenDialogConvert, setValue }) => {
  const [adultPrice, setAdultPrice] = useState({ initPrice: null, deducePrice: null, resultPrice: null, percentage: 0 });
  const [teenPrice, setTeenPrice] = useState({ initPrice: null, deducePrice: null, resultPrice: null, percentage: 0 });
  const [childPrice, setChildPrice] = useState({ initPrice: null, deducePrice: null, resultPrice: null, percentage: 0 });
  const [newValue, setNewValue] = useState(0);

  useEffect(() => {
    getSmallestPercentage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adultPrice.initPrice, adultPrice.deducePrice, teenPrice.initPrice, teenPrice.deducePrice, childPrice.initPrice, childPrice.deducePrice]);


  const updatePriceDetails = (priceType, setPriceType) => {
    if (priceType.initPrice !== null && priceType.deducePrice !== null) {
        const resultPrice = priceType.initPrice - priceType.deducePrice;
        const percentage = ((priceType.deducePrice / priceType.initPrice) * 100);

        setPriceType(prev => ({ ...prev, ...priceType, resultPrice, percentage }));
    }
};

const getSmallestPercentage = () => { 
    const percentages = [adultPrice.percentage, teenPrice.percentage, childPrice.percentage];
    
    const validPercentages = percentages.filter(percentage => percentage !== null && percentage !== 0);
    
    const minPercentage = validPercentages.length > 0 ? Math.min(...validPercentages) : 0;

    setNewValue(minPercentage)
};

const handleValidate = () => {
    setValue(newValue);
    setAdultPrice({ initPrice: null, deducePrice: null, resultPrice: null, percentage: 0 });
    setTeenPrice({ initPrice: null, deducePrice: null, resultPrice: null, percentage: 0 });
    setChildPrice({ initPrice: null, deducePrice: null, resultPrice: null, percentage: 0 });
    setOpenDialogConvert(false);
}

  return (
    <Dialog
      header="Convert To Percentage"
      visible={openDialogConvert}
      style={{}}
      onHide={() => setOpenDialogConvert(false)}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Typography variant="overline" sx={{ width: "150px" }}>Adult Price</Typography> 
          <Box>
            <InputNumber
              value={adultPrice.initPrice}
              onValueChange={(e) => {
                setAdultPrice((prevState) => ({ ...prevState, initPrice: e.value }));
                updatePriceDetails({ ...adultPrice, initPrice: e.value }, setAdultPrice);
              }}
              placeholder="Initial Price"
            />
          </Box>
          <RemoveIcon />
          <Box>
            <InputNumber
              value={adultPrice.deducePrice}
              onValueChange={(e) => {
                setAdultPrice((prevState) => ({ ...prevState, deducePrice: e.value }));
                updatePriceDetails({ ...adultPrice, deducePrice: e.value }, setAdultPrice);
              }}
              placeholder="Deduction Price"
            />
          </Box>
          <DragHandleIcon />
          <Box>
            <InputNumber value={adultPrice.resultPrice} disabled placeholder="Total Price" />
          </Box>
          <Box>
            <Typography variant="body2">{adultPrice.percentage.toFixed(2)}%</Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Typography variant="overline" sx={{ width: "150px" }}>Teen Price</Typography> 
          <Box>
            <InputNumber
              value={teenPrice.initPrice}
              onValueChange={(e) => {
                setTeenPrice((prevState) => ({ ...prevState, initPrice: e.value }));
                updatePriceDetails({ ...teenPrice, initPrice: e.value }, setTeenPrice);
              }}
              placeholder="Initial Price"
            />
          </Box>
          <RemoveIcon />
          <Box>
            <InputNumber
              value={teenPrice.deducePrice}
              onValueChange={(e) => {
                setTeenPrice((prevState) => ({ ...prevState, deducePrice: e.value }));
                updatePriceDetails({ ...teenPrice, deducePrice: e.value }, setTeenPrice);
              }}
              placeholder="Deduction Price"
            />
          </Box>
          <DragHandleIcon />
          <Box>
            <InputNumber value={teenPrice.resultPrice} disabled placeholder="Total Price" />
          </Box>
          <Box>
            <Typography variant="body2">{teenPrice.percentage.toFixed(2)}%</Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Typography variant="overline" sx={{ width: "150px" }}>Child Price</Typography> 
          <Box>
            <InputNumber
              value={childPrice.initPrice}
              onValueChange={(e) => {
                setChildPrice((prevState) => ({ ...prevState, initPrice: e.value }));
                updatePriceDetails({ ...childPrice, initPrice: e.value }, setChildPrice);
              }}
              placeholder="Initial Price"
            />
          </Box>
          <RemoveIcon />
          <Box>
            <InputNumber
              value={childPrice.deducePrice}
              onValueChange={(e) => {
                setChildPrice((prevState) => ({ ...prevState, deducePrice: e.value }));
                updatePriceDetails({ ...childPrice, deducePrice: e.value }, setChildPrice);
              }}
              placeholder="Deduction Price"
            />
          </Box>
          <DragHandleIcon />
          <Box>
            <InputNumber value={childPrice.resultPrice} disabled placeholder="Total Price" />
          </Box>
          <Box>
            <Typography variant="body2">{childPrice.percentage.toFixed(2)}%</Typography>
          </Box>
        </Box>

        <Box sx={{ display:"flex", flexDirection: "row", mt:2, justifyContent: "space-between", alignItems: "center",}}>
          <Typography variant="h6">New Value: {newValue}%</Typography>
          <Button onClick={() => handleValidate()}> Validate </Button>
        </Box>
      </Box>
    </Dialog>
  );
};

export default ConvertOfferValue;
