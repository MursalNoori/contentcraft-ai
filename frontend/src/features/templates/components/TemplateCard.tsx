import {
  Avatar,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ArticleOutlined,
  AutoAwesome,
  Favorite,
  FavoriteBorder,
  VisibilityOutlined,
} from "@mui/icons-material";
import type { Template } from "../types";

interface TemplateCardProps {
  template: Template;
  isFavorite: boolean;
  onPreview: (template: Template) => void;
  onToggleFavorite: (templateId: string) => void;
  onUseTemplate: (template: Template) => void;
}

export default function TemplateCard({
  template,
  isFavorite,
  onPreview,
  onToggleFavorite,
  onUseTemplate,
}: TemplateCardProps) {
  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        transition: "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 12px 28px rgba(11,31,70,0.10)",
          borderColor: "primary.main",
        },
      }}
    >
      <CardContent sx={{ p: 2.5, display: "flex", flexDirection: "column", flex: 1 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
          <Avatar
            variant="rounded"
            sx={{ bgcolor: "primary.main", color: "#fff", width: 44, height: 44 }}
          >
            {template.featured ? <AutoAwesome /> : <ArticleOutlined />}
          </Avatar>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            {template.featured && (
              <Chip size="small" color="primary" variant="outlined" label="Featured" />
            )}
            <Tooltip title={isFavorite ? "Remove from saved templates" : "Save template"}>
              <IconButton
                size="small"
                color={isFavorite ? "error" : "default"}
                aria-label={isFavorite ? "Unsave template" : "Save template"}
                onClick={() => onToggleFavorite(template.id)}
              >
                {isFavorite ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        <Chip
          size="small"
          label={template.category}
          sx={{ alignSelf: "flex-start", mt: 2, mb: 1 }}
        />
        <Typography variant="h6" fontWeight={800} sx={{ mb: 0.75 }}>
          {template.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65, flex: 1 }}>
          {template.description}
        </Typography>

        <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 2, mb: 2 }}>
          <Chip size="small" variant="outlined" label={template.contentType} />
          <Chip size="small" variant="outlined" label={template.tone} />
          <Chip size="small" variant="outlined" label={template.length} />
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button
            fullWidth
            size="small"
            variant="outlined"
            startIcon={<VisibilityOutlined />}
            onClick={() => onPreview(template)}
          >
            Preview
          </Button>
          <Button
            fullWidth
            size="small"
            variant="contained"
            onClick={() => onUseTemplate(template)}
          >
            Use Template
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
