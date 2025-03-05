
import React, { useState, useEffect } from "react";
import { DollarSign, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CurrencyConverterProps {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
  inline?: boolean; // Added the inline prop as optional
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  amount,
  fromCurrency,
  toCurrency,
  inline = false, // Default value is false
}) => {
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [rate, setRate] = useState<number>(0.27); // Default approximate SAR to USD rate

  useEffect(() => {
    // In a real application, you would fetch the current exchange rate from an API
    // For now, we'll use a static rate (1 SAR ≈ 0.27 USD)
    const calculateConversion = () => {
      setConvertedAmount(Number((amount * rate).toFixed(2)));
    };

    calculateConversion();
  }, [amount, rate]);

  if (!convertedAmount) return null;

  // If inline is true, render a simpler version without tooltip
  if (inline) {
    return (
      <span className="text-sm text-gray-500">
        <DollarSign className="inline h-3 w-3 mr-0.5" />
        {convertedAmount} USD
      </span>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center text-gray-500 text-sm cursor-help">
            <span className="flex items-center">
              <DollarSign className="h-3 w-3 mr-0.5" />
              {convertedAmount} USD
            </span>
            <HelpCircle className="h-3 w-3 ml-1 text-gray-400" />
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p>PayPal only accepts USD for payments. This is the approximate converted amount from SAR.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
