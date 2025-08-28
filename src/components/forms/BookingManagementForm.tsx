import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon } from 'lucide-react';
import { Booking, BookingCreate, BookingUpdate, BookingStatus, PaymentStatus } from '@/api/types';
import { toast } from '@/components/ui/use-toast';

// Booking form validation schema
const bookingFormSchema = z.object({
  property_id: z.string().min(1, 'Property is required'),
  check_in_date: z.date({ required_error: 'Check-in date is required' }),
  check_out_date: z.date({ required_error: 'Check-out date is required' }),
  number_of_guests: z.number().min(1, 'At least 1 guest is required').max(50, 'Maximum 50 guests'),
  guest_name: z.string().min(1, 'Guest name is required').max(100, 'Guest name must be less than 100 characters'),
  guest_email: z.string().email('Please enter a valid email address'),
  guest_phone: z.string()
    .regex(/^[+]?[\d\s\-()]{10,}$/, 'Please enter a valid phone number')
    .optional(),
  special_requests: z.string().max(500, 'Special requests must be less than 500 characters').optional(),
  channel: z.string().optional(),
  external_id: z.string().optional(),
  status: z.nativeEnum(BookingStatus).optional(),
  payment_status: z.nativeEnum(PaymentStatus).optional(),
}).refine((data) => data.check_out_date > data.check_in_date, {
  message: 'Check-out date must be after check-in date',
  path: ['check_out_date'],
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

interface BookingManagementFormProps {
  booking?: Booking;
  properties?: Array<{ id: string; name: string; max_guests: number }>;
  onSubmit: (data: BookingCreate | BookingUpdate) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  showStatusFields?: boolean;
}

const channels = [
  { value: 'airbnb', label: 'Airbnb' },
  { value: 'booking', label: 'Booking.com' },
  { value: 'expedia', label: 'Expedia' },
  { value: 'vrbo', label: 'VRBO' },
  { value: 'direct', label: 'Direct Booking' },
  { value: 'other', label: 'Other' },
];

export const BookingManagementForm: React.FC<BookingManagementFormProps> = ({
  booking,
  properties = [],
  onSubmit,
  onCancel,
  isLoading = false,
  showStatusFields = false,
}) => {
  const isEdit = !!booking;

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      property_id: booking?.property_id || '',
      check_in_date: booking?.check_in_date ? new Date(booking.check_in_date) : undefined,
      check_out_date: booking?.check_out_date ? new Date(booking.check_out_date) : undefined,
      number_of_guests: booking?.number_of_guests || 2,
      guest_name: booking?.guest_name || '',
      guest_email: booking?.guest_email || '',
      guest_phone: booking?.guest_phone || '',
      special_requests: booking?.special_requests || '',
      channel: booking?.channel || '',
      external_id: booking?.external_id || '',
      status: booking?.status || BookingStatus.PENDING,
      payment_status: booking?.payment_status || PaymentStatus.PENDING,
    },
  });

  const selectedPropertyId = form.watch('property_id');
  const selectedProperty = properties.find(p => p.id === selectedPropertyId);

  const handleSubmit = async (values: BookingFormValues) => {
    try {
      // Convert dates to ISO strings
      const submitData = {
        ...values,
        check_in_date: values.check_in_date.toISOString().split('T')[0],
        check_out_date: values.check_out_date.toISOString().split('T')[0],
      };

      await onSubmit(submitData);
      toast({
        title: isEdit ? 'Booking updated' : 'Booking created',
        description: `Booking for ${values.guest_name} has been ${isEdit ? 'updated' : 'created'} successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${isEdit ? 'update' : 'create'} booking. Please try again.`,
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{isEdit ? 'Edit Booking' : 'Create New Booking'}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Property Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Property & Dates</h3>
              <FormField
                control={form.control}
                name="property_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Property *</FormLabel>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a property" />
                        </SelectTrigger>
                        <SelectContent>
                          {properties.map((property) => (
                            <SelectItem key={property.id} value={property.id}>
                              {property.name} (Max {property.max_guests} guests)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="check_in_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Check-in Date *</FormLabel>
                      <FormControl>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, "PPP") : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="check_out_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Check-out Date *</FormLabel>
                      <FormControl>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, "PPP") : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => {
                                const checkIn = form.getValues('check_in_date');
                                return date <= (checkIn || new Date());
                              }}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="number_of_guests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Guests *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          max={selectedProperty?.max_guests || 50}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        />
                      </FormControl>
                      <FormMessage />
                      {selectedProperty && (
                        <FormDescription>
                          Maximum {selectedProperty.max_guests} guests for this property
                        </FormDescription>
                      )}
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Guest Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Guest Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="guest_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Guest Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="guest_email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Guest Email *</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john.doe@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="guest_phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guest Phone</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+966 50 123 4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="special_requests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any special requests or notes..."
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Booking Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Booking Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="channel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Booking Channel</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select channel" />
                          </SelectTrigger>
                          <SelectContent>
                            {channels.map((channel) => (
                              <SelectItem key={channel.value} value={channel.value}>
                                {channel.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="external_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>External ID</FormLabel>
                      <FormControl>
                        <Input placeholder="Channel booking ID" {...field} />
                      </FormControl>
                      <FormMessage />
                      <FormDescription>
                        Booking ID from the external channel (if applicable)
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Status Fields (only show for edit mode or when explicitly requested) */}
            {(isEdit || showStatusFields) && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Status</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Booking Status</FormLabel>
                        <FormControl>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(BookingStatus).map((status) => (
                                <SelectItem key={status} value={status}>
                                  {status.replace('_', ' ').toUpperCase()}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="payment_status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Status</FormLabel>
                        <FormControl>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select payment status" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(PaymentStatus).map((status) => (
                                <SelectItem key={status} value={status}>
                                  {status.replace('_', ' ').toUpperCase()}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-2 pt-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="animate-spin mr-2">⭘</span>
                    {isEdit ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  isEdit ? 'Update Booking' : 'Create Booking'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};