import React from 'react';
import {
  ListItem,
  ListItemText,
  Chip,
  Box,
  Typography,
  Divider,
  Button,
  Stack,
  Fade
} from '@mui/material';
import {
  Code as CodeIcon,
  Description as DescIcon,
  Info as InfoIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { SearchResult } from '../../types';
import { formatDate } from '../../utils/helpers';

interface ResultCardProps {
  result: SearchResult;
  onSelect: () => void;
  isLast?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  onSelect,
  isLast = false
}) => {
  const { item, score, matchType, hierarchy } = result;
  const matchPercentage = Math.round((1 - score) * 100);

  return (
    <Fade in timeout={300}>
      <Box>
        <ListItem
          sx={{
            py: 2,
            px: 3,
            '&:hover': {
              bgcolor: 'action.hover'
            }
          }}
        >
          <ListItemText
            primary={
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h6" component="div">
                    {item.description}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Chip
                      icon={<CodeIcon />}
                      label={item.itemCode}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      label={`Level ${item.level}`}
                      size="small"
                      color="secondary"
                    />
                    <Chip
                      label={`${matchPercentage}% match`}
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                  </Stack>
                </Box>
                
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ViewIcon />}
                  onClick={onSelect}
                >
                  View Details
                </Button>
              </Stack>
            }
            secondary={
              <Box sx={{ mt: 2 }}>
                {item.descriptionDetails && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    <InfoIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                    {item.descriptionDetails}
                  </Typography>
                )}
                
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  <strong>Hierarchy:</strong> {hierarchy.join(' → ')}
                </Typography>
                
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary">
                    Matched in: <strong>{matchType.replace(/([A-Z])/g, ' $1').toLowerCase()}</strong>
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Sheet: {item.sheetName} • Updated: {formatDate(item.updatedAt)}
                  </Typography>
                </Stack>
              </Box>
            }
          />
        </ListItem>
        {!isLast && <Divider />}
      </Box>
    </Fade>
  );
};