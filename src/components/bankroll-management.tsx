"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { BankrollSettings } from '@/lib/types';
import { formatCurrency, calculateRecommendedStake } from '@/lib/calculations';
import { Settings, DollarSign, AlertTriangle, Lock, Unlock } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

interface BankrollManagementProps {
  settings: BankrollSettings;
  onUpdateSettings: (settings: BankrollSettings) => void;
}

export function BankrollManagement({ settings, onUpdateSettings }: BankrollManagementProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [stakePercentage, setStakePercentage] = useState(5);
  const [formData, setFormData] = useState({
    targetBalance: settings.targetBalance?.toString() || '',
    riskLimit: settings.riskLimit?.toString() || '',
    maxLossPerDay: settings.maxLossPerDay?.toString() || ''
  });
  
  const handleSave = () => {
    onUpdateSettings({
      ...settings,
      targetBalance: formData.targetBalance ? parseFloat(formData.targetBalance) : undefined,
      riskLimit: formData.riskLimit ? parseFloat(formData.riskLimit) : undefined,
      maxLossPerDay: formData.maxLossPerDay ? parseFloat(formData.maxLossPerDay) : undefined
    });
    setIsOpen(false);
  };
  
  const toggleBlock = () => {
    onUpdateSettings({
      ...settings,
      isBlocked: !settings.isBlocked,
      blockReason: !settings.isBlocked ? 'Bloqueio manual ativado' : undefined
    });
  };
  
  const recommendedStake = calculateRecommendedStake(settings.currentBalance, stakePercentage);
  
  return (
    <div className="space-y-4">
      <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-500/10">
              <DollarSign className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Gestão de Banca</h3>
              <p className="text-sm text-muted-foreground">
                Configure limites e calcule stakes
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-card/50 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Banca Inicial</p>
            <p className="text-xl font-bold">{formatCurrency(settings.initialBalance)}</p>
          </div>
          <div className="p-4 bg-card/50 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Banca Atual</p>
            <p className="text-xl font-bold">{formatCurrency(settings.currentBalance)}</p>
          </div>
          <div className="p-4 bg-card/50 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Variação</p>
            <p className={`text-xl font-bold ${
              settings.currentBalance >= settings.initialBalance ? 'text-green-500' : 'text-red-500'
            }`}>
              {settings.currentBalance >= settings.initialBalance ? '+' : ''}
              {formatCurrency(settings.currentBalance - settings.initialBalance)}
            </p>
          </div>
        </div>
        
        {/* Calculadora de Stake */}
        <div className="p-4 bg-card/50 rounded-lg space-y-4">
          <h4 className="font-semibold">Calculadora de Stake</h4>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Porcentagem da Banca</Label>
              <span className="text-sm font-semibold">{stakePercentage}%</span>
            </div>
            <Slider
              value={[stakePercentage]}
              onValueChange={(value) => setStakePercentage(value[0])}
              min={1}
              max={20}
              step={0.5}
              className="mb-2"
            />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Stake Recomendado:</span>
              <span className="text-lg font-bold text-purple-500">
                {formatCurrency(recommendedStake)}
              </span>
            </div>
          </div>
        </div>
        
        {/* Bloqueio de Apostas */}
        <div className="mt-4 p-4 bg-card/50 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.isBlocked ? (
                <Lock className="w-5 h-5 text-red-500" />
              ) : (
                <Unlock className="w-5 h-5 text-green-500" />
              )}
              <div>
                <p className="font-semibold">
                  {settings.isBlocked ? 'Apostas Bloqueadas' : 'Apostas Liberadas'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {settings.isBlocked 
                    ? 'Desbloqueie para registrar novas apostas' 
                    : 'Bloqueie para evitar apostas impulsivas'}
                </p>
              </div>
            </div>
            <Switch
              checked={settings.isBlocked}
              onCheckedChange={toggleBlock}
            />
          </div>
        </div>
      </Card>
      
      {/* Configurações Avançadas */}
      {isOpen && (
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h4 className="text-lg font-bold mb-4">Configurações Avançadas</h4>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="targetBalance">Meta de Banca (opcional)</Label>
              <Input
                id="targetBalance"
                type="number"
                step="0.01"
                value={formData.targetBalance}
                onChange={(e) => setFormData({ ...formData, targetBalance: e.target.value })}
                placeholder="Ex: 5000.00"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Defina uma meta para sua banca
              </p>
            </div>
            
            <div>
              <Label htmlFor="riskLimit">Limite de Risco (% de perda)</Label>
              <Input
                id="riskLimit"
                type="number"
                step="1"
                min="1"
                max="100"
                value={formData.riskLimit}
                onChange={(e) => setFormData({ ...formData, riskLimit: e.target.value })}
                placeholder="Ex: 20"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Alerta quando atingir esta porcentagem de perda
              </p>
            </div>
            
            <div>
              <Label htmlFor="maxLossPerDay">Perda Máxima por Dia</Label>
              <Input
                id="maxLossPerDay"
                type="number"
                step="0.01"
                value={formData.maxLossPerDay}
                onChange={(e) => setFormData({ ...formData, maxLossPerDay: e.target.value })}
                placeholder="Ex: 200.00"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Bloqueio automático ao atingir este valor de perda diária
              </p>
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} className="flex-1">
                Salvar Configurações
              </Button>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </Card>
      )}
      
      {/* Alertas de Risco */}
      {settings.riskLimit && (
        <Card className="p-4 bg-amber-500/10 border-amber-500/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-500">Gestão de Risco Ativa</p>
              <p className="text-sm text-muted-foreground mt-1">
                Você será alertado ao atingir {settings.riskLimit}% de perda da banca inicial.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
