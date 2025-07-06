/* eslint-disable react/prop-types */
import { useState } from 'react';

import { Dialog } from 'primereact/dialog';
import { Steps } from 'primereact/steps';
import { Box, Typography, Button, DialogActions, CircularProgress } from '@mui/material';

import AddRoomDetail from './AddRoomDetail';
import CreateRoomTariffGeneralInfo from '../RoomTariffGeneralInfo/CreateRoomTariffGeneralInfo';

import { colors } from '../../../../Const';

export default function RoomDetailStepper({ 
  open, 
  handleClose, 
  roomType,
  currentRoomTypeId,
  onSubmit,
  showToast, 
  toast,
  preloadedFormData = null,
  roomTypeName = null
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [roomDetail, setRoomDetail] = useState(null);
  const [roomDetailId, setRoomDetailId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  
  // Function to get room type name
  const getRoomTypeName = () => {
    if (roomTypeName) return roomTypeName;
    if (roomType?.RoomTypeName) return roomType.RoomTypeName;
    if (roomType?.room_name) return roomType.room_name;
    if (roomType?.name) return roomType.name;
    return 'Unknown Room Type';
  };
  
  // When closing, reset state
  const handleOnClose = () => {
    if (handleClose) {
      setActiveIndex(0);
      setRoomDetail(null);
      setRoomDetailId(null);
      setError("");
      setIsComplete(false);
      setLoading(false);
      handleClose();
    }
  };

  // Handle room detail creation (Step 1 completion)
  const handleRoomDetailCreated = async (createdRoomDetail) => {
    console.log('Room Detail Created:', createdRoomDetail); // Debug log
    
    // Extract room detail ID from the response
    const detailId = createdRoomDetail?.RoomDetailId || 
                    createdRoomDetail?.id_roomdetail || 
                    createdRoomDetail?.roomdetail?.RoomDetailId ||
                    createdRoomDetail?.roomdetail?.id_roomdetail;
    
    if (!detailId) {
      setError("Failed to get Room Detail ID from response");
      showToast(toast, 'error', 'Error', 'Failed to get Room Detail ID');
      return;
    }

    setRoomDetail(createdRoomDetail);
    setRoomDetailId(detailId);
    
    // Add success toast message
    showToast(toast, 'success', 'Success', 'Room detail created successfully');
    
    // Move to next step
    setActiveIndex(1);
  };

  // Handle tariff step completion (Step 2 completion)
  const handleTariffStepComplete = () => {
    setIsComplete(true);
    if (onSubmit) {
      onSubmit(roomDetail);
    }
    
    // Add success toast message for completing the whole process
    showToast(toast, 'success', 'Success', 'Room detail and tariff setup completed');
    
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
    // Only allow going back to step 0 if room detail is created
    // Don't allow jumping to step 1 without completing step 0
    if (e.index === 0) {
      setActiveIndex(0);
    } else if (e.index === 1 && roomDetail && roomDetailId) {
      setActiveIndex(1);
    } else if (e.index === 1) {
      // Add toast warning for trying to skip steps
      showToast(toast, 'warn', 'Warning', 'Please complete the Room Detail step first');
    }
  };

  // Footer buttons
  const renderFooter = () => {
    return (
      <DialogActions>
        {activeIndex === 1 && !isComplete && (
          <Button
            onClick={() => setActiveIndex(0)}
            variant="outlined"
          >
            Back
          </Button>
        )}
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

  // Handle room detail submission for stepper mode
  const handleRoomDetailSubmit = async (roomDetailData) => {
    try {
      setLoading(true);
      setError("");
      
      // Call the parent's onSubmit to create the room detail
      const response = await onSubmit(roomDetailData);
      await handleRoomDetailCreated(response);
      
      return response;
    } catch (error) {
      setError(error.response?.data?.error || error.message || 'Failed to create room detail');
      showToast(toast, 'error', 'Error', error.response?.data?.error || error.message || 'Failed to create room detail');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Render the current step content
  const renderStepContent = () => {
    switch (activeIndex) {
      case 0:
        return (
          <AddRoomDetail
            open={false} // Don't show as dialog since it's inside stepper
            handleClose={() => {}} // Not used in stepper mode
            currentRoomTypeId={currentRoomTypeId}
            showToast={showToast}
            toast={toast}
            stepperMode={true}
            onSubmit={handleRoomDetailSubmit}
            preloadedFormData={preloadedFormData}
            roomTypeName={getRoomTypeName()}
            roomType={roomType}
          />
        );
      case 1:
        return (
          <CreateRoomTariffGeneralInfo
            roomDetail={roomDetail}
            showToast={showToast}
            toast={toast}
            onFinish={handleTariffStepComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog
      header="Add Room Detail"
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
            <Typography sx={{ ml: 2 }}>Processing...</Typography>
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