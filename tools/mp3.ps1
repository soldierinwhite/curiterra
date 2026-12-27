# Makes small mp3 files of every wav in a folder, with what Windows already has. Used by voice.py films.
param([string]$from,[string]$to,[int]$rate=40000)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
[void][Windows.Storage.StorageFolder,Windows.Storage,ContentType=WindowsRuntime]
[void][Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime]
[void][Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime]
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()
$op=($m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
$ac=($m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1'})[0]
function W($t,$r){$k=$op.MakeGenericMethod($r).Invoke($null,@($t));$k.Wait();$k.Result}
$p=[Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
$p.Audio=[Windows.Media.MediaProperties.AudioEncodingProperties]::CreateMp3(24000,1,$rate)
$dir=W ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($to)) ([Windows.Storage.StorageFolder])
$t=New-Object Windows.Media.Transcoding.MediaTranscoder
foreach($f in Get-ChildItem $from -Filter *.wav){
 $s=W ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
 $d=W ($dir.CreateFileAsync($f.BaseName+'.mp3',[Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
 $r=W ($t.PrepareFileTranscodeAsync($s,$d,$p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
 if($r.CanTranscode){$k=$ac.MakeGenericMethod([double]).Invoke($null,@($r.TranscodeAsync()));$k.Wait()}else{"$($f.Name): $($r.FailureReason)"}
}
