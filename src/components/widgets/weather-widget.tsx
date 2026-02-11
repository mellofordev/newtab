import { useEffect, useState } from 'react'
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudDrizzle, Loader2 } from 'lucide-react'

type WeatherData = {
  temp: number
  high: number
  low: number
  weatherCode: number
  condition: string
}

const WMO_CONDITIONS: Record<number, { label: string; icon: 'sun' | 'cloud' | 'drizzle' | 'rain' | 'snow' | 'thunder' }> = {
  0: { label: 'Clear Sky', icon: 'sun' },
  1: { label: 'Mainly Clear', icon: 'sun' },
  2: { label: 'Partly Cloudy', icon: 'cloud' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Foggy', icon: 'cloud' },
  48: { label: 'Rime Fog', icon: 'cloud' },
  51: { label: 'Light Drizzle', icon: 'drizzle' },
  53: { label: 'Drizzle', icon: 'drizzle' },
  55: { label: 'Dense Drizzle', icon: 'drizzle' },
  61: { label: 'Light Rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain' },
  71: { label: 'Light Snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy Snow', icon: 'snow' },
  77: { label: 'Snow Grains', icon: 'snow' },
  80: { label: 'Light Showers', icon: 'rain' },
  81: { label: 'Showers', icon: 'rain' },
  82: { label: 'Heavy Showers', icon: 'rain' },
  85: { label: 'Snow Showers', icon: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'thunder' },
  96: { label: 'Thunderstorm w/ Hail', icon: 'thunder' },
  99: { label: 'Thunderstorm w/ Heavy Hail', icon: 'thunder' },
}

function getCondition(code: number) {
  return WMO_CONDITIONS[code] ?? { label: 'Unknown', icon: 'cloud' as const }
}

const ICON_MAP = {
  sun: Sun,
  cloud: Cloud,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  thunder: CloudLightning,
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const fetchWeather = async (lat: number, lon: number) => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&temperature_unit=celsius&forecast_days=1`
        const res = await fetch(url)
        if (!res.ok) throw new Error('API error')
        const data = await res.json()

        if (cancelled) return

        setWeather({
          temp: Math.round(data.current.temperature_2m),
          weatherCode: data.current.weather_code,
          condition: getCondition(data.current.weather_code).label,
          high: Math.round(data.daily.temperature_2m_max[0]),
          low: Math.round(data.daily.temperature_2m_min[0]),
        })
      } catch {
        if (!cancelled) setError('Failed to fetch')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (!navigator.geolocation) {
      setError('No geolocation')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
      () => {
        // Fallback: New York
        fetchWeather(40.71, -74.01)
      },
    )

    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full min-h-[120px]">
        <Loader2 className="w-5 h-5 text-white/30 animate-spin" />
      </div>
    )
  }

  if (error || !weather) {
    return (
      <div className="flex items-center justify-center w-full min-h-[120px] text-xs text-white/30 font-dot">
        {error ?? 'No data'}
      </div>
    )
  }

  const condInfo = getCondition(weather.weatherCode)
  const Icon = ICON_MAP[condInfo.icon]

  return (
    <div className="flex flex-col gap-3 w-full font-dot">
      {/* Icon */}
      <div className="relative w-10 h-10">
        <Icon className={`w-10 h-10 ${condInfo.icon === 'sun' ? 'text-amber-400' : 'text-white/60'}`} />
      </div>

      {/* Temperature */}
      <div className="text-4xl text-white tabular-nums">
        {weather.temp}°
      </div>

      {/* Condition */}
      <div className="text-[10px] text-white/50 uppercase tracking-wider">{weather.condition}</div>

      {/* High / Low */}
      <div className="flex gap-3 text-[10px] text-white/30">
        <span>H: {weather.high}°</span>
        <span>L: {weather.low}°</span>
      </div>
    </div>
  )
}
