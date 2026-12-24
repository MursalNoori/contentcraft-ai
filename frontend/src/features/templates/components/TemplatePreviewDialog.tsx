import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { Close, Favorite, FavoriteBorder, RocketLaunch } from "@mui/icons-material";
import type { Template } from "../types";

interface TemplatePreviewDialogProps {
  template: Template | null;
  open: boolean;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (templateId: string) => void;
  onUseTemplate: (template: Template) => void;
}

export default function TemplatePreviewDialog({
  template,
  open,
  isFavorite,
  onClose,
  onToggleFavorite,
  onUseTemplate,
}: TemplatePreviewDialogProps) {
  if (!template) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pr: 7 }}>
        <Typography variant="overline" color="primary.main" fontWeight={800}>
          TEMPLATE PREVIEW
        </Typography>
        <Typography variant="h5" fontWeight={800}>{template.title}</Typography>
        <IconButton
          aria-label="Close preview"
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {template.description}
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
          <Chip size="small" color="primary" label={template.category} />
          <Chip size="small" label={template.contentType} />
          <Chip size="small" label={template.tone} />
          <Chip size="small" label={`${template.length} length`} />
          <Chip size="small" label={template.audience} />
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2" fontWeight={800} gutterBottom>
          Prompt preview
        </Typography>
        <Typography
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: "action.hover",
            whiteSpace: "pre-wrap",
            lineHeight: 1.8,
          }}
        >
          {template.topic}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
          You can customize the topic and writing settings in AI Writer before generating.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 2, justifyContent: "space-between" }}>
        <Button
          color={isFavorite ? "error" : "inherit"}
          startIcon={isFavorite ? <Favorite /> : <FavoriteBorder />}
          onClick={() => onToggleFavorite(template.id)}
        >
          {isFavorite ? "Saved" : "Save template"}
        </Button>
        <Button
          variant="contained"
          endIcon={<RocketLaunch />}
          onClick={() => onUseTemplate(template)}
        >
          Use Template
        </Button>
      </DialogActions>
    </Dialog>
  );
}
