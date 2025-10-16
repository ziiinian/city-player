import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormData } from '../../schemas/eventSchema';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../ui/form';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Palette, Check } from 'lucide-react';
import { getColorSchemeClasses, getColorSchemeName } from '../../utils/colorSchemes';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';

interface StepDetailsProps {
  form: UseFormReturn<FormData>;
}

export const StepDetails: React.FC<StepDetailsProps> = ({ form }) => {
  const { tokens } = useTheme();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="h-5 w-5" style={{ color: tokens.accentB }} />
            <span>配色方案选择</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 配色方案选择 */}
          <FormField
            control={form.control}
            name="colorScheme"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Palette className="h-4 w-4" />
                  <span>配色方案</span>
                </FormLabel>
                <FormControl>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      'lemon-sky', 'sakura-night', 'tangerine-teal', 'matcha-grape',
                      'sunset-ocean', 'honey-lavender', 'mint-cola', 'apricot-ink',
                      'neon-lime-magenta', 'sand-emerald', 'glacier-cherry', 'pistachio-rose',
                      'pacific-gold', 'clay-cobalt'
                    ].map((scheme) => (
                      <button
                        key={scheme}
                        type="button"
                        onClick={() => {
                          field.onChange(scheme);
                          console.log('配色方案已选择:', scheme);
                        }}
                        className="relative p-3 rounded-lg border-2 transition-all duration-200 hover:scale-105"
                        style={{
                          borderColor: field.value === scheme ? tokens.accentB : tokens.muted + '40',
                          boxShadow: field.value === scheme ? `0 0 0 2px ${tokens.accentB}40` : 'none'
                        }}
                      >
                        <div className={cn(
                          'w-full h-12 rounded-md bg-gradient-to-r mb-2',
                          getColorSchemeClasses(scheme)
                        )} />
                        <p className="text-xs text-center" style={{ color: tokens.muted }}>
                          {getColorSchemeName(scheme)}
                        </p>
                        {field.value === scheme && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: tokens.accentB }}>
                            <Check className="h-3 w-3" style={{ color: tokens.panel }} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </FormControl>
                <div className="mt-2 text-xs" style={{ color: tokens.muted }}>
                  {field.value ? `已选择：${getColorSchemeName(field.value)}` : '请选择一个配色方案'}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
};