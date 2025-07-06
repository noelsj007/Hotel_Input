/* eslint-disable react/prop-types */
import { useState, useEffect, useCallback } from 'react';

import { Dialog } from 'primereact/dialog';
import { Steps } from 'primereact/steps';
import { Box, Typography, Button, DialogActions, CircularProgress } from '@mui/material';

import EditRoomDetail from './EditRoomDetail';
import EditRoomTariffGeneralInfo from '../RoomTariffGeneralInfo/EditRoomTariffGeneralInfo';

import { colors } from '../../../../Const';
import axiosInstance from '../../../../AuthMidleware';

export default function EditRoomDetailStepper({ 
  open, 
  handleClose, 
  roomDetailData,
  onUpdated,
  showToast, 
  toast,
  hotelId,
  roomType = null, // Optional room type data for display
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [roomDetail, setRoomDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [tariffGeneralInfos, setTariffGeneralInfos] = useState([]);
  
  // When closing, reset state
  const handleOnClose = () => {
    if (handleClose) {
      setActiveIndex(0);
      setRoomDetail(null);
      setError("");
      setIsComplete(false);
      setLoading(false);
      handleClose();
    }
  };

  // Fetch tariff general infos for the room detail
  const fetchTariffGeneralInfos = useCallback(async (roomDetailId) => {
    if (!roomDetailId) return;
    
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/accom/RoomTariffGeneralInfo`, {
        params: { RoomDetailId: roomDetailId }
      });
      
      if (response.data && Array.isArray(response.data.tariff_general_infos)) {
        setTariffGeneralInfos(response.data.tariff_general_infos);
      } else {
        setTariffGeneralInfos([]);
      }
    } catch (err) {
      setError(`Failed to load tariff information: ${err.message}`);
      showToast(toast, 'error', 'Error', `Failed to load tariff information: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [showToast, toast]);

  // Initialize with data
  useEffect(() => {
    if (roomDetailData) {
      setRoomDetail(roomDetailData);
      
      // Fetch tariff general infos if we have a valid roomDetailId
      const roomDetailId = roomDetailData?.RoomDetailId;
      if (roomDetailId) {
        fetchTariffGeneralInfos(roomDetailId);
      }
    }
  }, [roomDetailData, fetchTariffGeneralInfos]);

  // Handle room detail update (Step 1 completion)
  const handleRoomDetailUpdated = async (updatedRoomDetail) => {
   
    
    setRoomDetail(updatedRoomDetail);
    showToast(toast, 'success', 'Success', 'Room detail updated successfully');
    
    // Move to next step
    setActiveIndex(1);
  };

  // Handle tariff step completion (Step 2 completion)
  const handleTariffStepComplete = () => {
    setIsComplete(true);
    if (onUpdated) {
      onUpdated(roomDetail);
    }
    
    showToast(toast, 'success', 'Success', 'Room detail and tariff updates completed');
    
    setTimeout(() => {
      handleOnClose();
    }, 1000);
  };

  // Define steps for the stepper
  const steps = [
    { label: 'Room Detail' },
    { label: 'Tariff General Info' }
  ];

  // Handle step click navigation - prevent jumping ahead
  const handleStepClick = (e) => {
    // Only allow navigation between steps if we have a valid room detail
    if (e.index === 0) {
      setActiveIndex(0);
    } else if (e.index === 1 && roomDetail) {
      setActiveIndex(1);
    } else if (e.index === 1) {
      showToast(toast, 'warn', 'Warning', 'Please complete the Room Detail step first');
    }
  };

  // Footer buttons
  const renderFooter = () => {
    return (
      <DialogActions>
        {isComplete && (
          <Button
            onClick={handleOnClose}
            variant="contained"
            sx={{ backgroundColor: colors.success }}
          >
            Done
          </Button>
        )}
      </DialogActions>
    );
  };

  // Custom header with Room Type info - FIXED VERSION
  const renderHeader = () => {
    // Get room type info from roomDetailData if roomType prop is not provided
    const roomTypeInfo = roomType || roomDetailData?.RoomDetailRoomType || {};
    const roomTypeId = roomTypeInfo?.RoomTypeId || roomTypeInfo?.id_roomtype || '';
    const roomTypeName = roomTypeInfo?.RoomTypeName || roomTypeInfo?.room_name || '';
    
    // Get room detail info
    const roomDetailName = roomDetailData?.RoomDetailName || roomDetailData?.name || '';
    
    return (
      <span>
        Edit Room Detail
        {(roomTypeId || roomTypeName || roomDetailName) && (
          <span style={{ color: colors.unable || '#666', fontSize: "16px", marginLeft: '10px' }}>
            {roomTypeId && `[${roomTypeId}]`}
            {roomDetailName && ` - ${roomDetailName}`}
          </span>
        )}
      </span>
    );
  };

  // Render the current step content
  const renderStepContent = () => {
    switch (activeIndex) {
      case 0:
        return (
          <EditRoomDetail
            roomDetailData={roomDetailData}
            showToast={showToast}
            toast={toast}
            stepperMode={true}
            onUpdated={(updatedDetail) => {
              handleRoomDetailUpdated(updatedDetail);
            }}
          />
        );
      case 1:
        return (
          <EditRoomTariffGeneralInfo
            roomDetailId={roomDetail?.RoomDetailId}
            hotelId={hotelId}
            tariffGeneralInfos={tariffGeneralInfos}
            showToast={showToast}
            toast={toast}
            onFinish={handleTariffStepComplete}
            stepperMode={true}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog
      header={renderHeader()}
      visible={open}
      onHide={handleOnClose}
      style={{ width: '80vw' }}
      footer={renderFooter()}
      breakpoints={{ '960px': '90vw', '640px': '95vw' }}
    >
      <Box sx={{ padding: 2 }}>
        <Steps
          model={steps}
          activeIndex={activeIndex}
          onSelect={handleStepClick}
          readOnly={false}
        />
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ minHeight: '50vh', marginTop: 4 }}>
            {error ? (
              <Typography color="error">{error}</Typography>
            ) : (
              renderStepContent()
            )}
          </Box>
        )}
      </Box>
    </Dialog>
  );
}