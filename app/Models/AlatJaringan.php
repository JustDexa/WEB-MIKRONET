<?php
final class AlatJaringan
{
    public const MENU = [
        'ip'=>'IP & subnetting', 'vlsm'=>'VLSM', 'basis'=>'Konversi bilangan',
        'band'=>'Bandwidth', 'radio'=>'Wireless', 'cli'=>'Cisco & MikroTik',
        'kata'=>'Kamus & port', 'cek'=>'Diagnosis jaringan'
    ];

    public static function terkait(int $nomor): array
    {
        return match ($nomor) {
            1 => ['ip','basis','cli'], 2 => ['vlsm','ip','cli'],
            4 => ['radio','band','cek'], 6 => ['band','cli','kata'],
            9 => ['vlsm','band','radio'], 10 => ['cek','kata','vlsm'],
            default => ['cli','ip','cek']
        };
    }

    public static function vlsm(string $blok, string $daftar): array
    {
        [$ip,$prefix] = array_pad(explode('/',trim($blok),2),2,'');
        if (!filter_var($ip,FILTER_VALIDATE_IP,FILTER_FLAG_IPV4) ||
            !ctype_digit($prefix) || (int)$prefix > 30)
            throw new InvalidArgumentException('Gunakan alamat jaringan IPv4 dengan prefix /0 sampai /30.');
        $awal = ip2long($ip);
        $kapasitas = 1 << (32-(int)$prefix);
        if ($awal % $kapasitas)
            throw new InvalidArgumentException('Mulai dari alamat jaringan '.long2ip($awal - $awal % $kapasitas).'/'.$prefix);
        $urut = [];
        foreach (preg_split('/\R/',trim($daftar)) as $baris) {
            if (trim($baris)==='') continue;
            if (!preg_match('/^(.{1,80}?)\s+([1-9][0-9]{0,9})$/u',trim($baris),$m))
                throw new InvalidArgumentException('Isi satu nama dan jumlah host positif per baris. Contoh: Lab 50');
            $urut[] = [$m[1],(int)$m[2]];
        }
        if (!$urut || count($urut)>64) throw new InvalidArgumentException('Masukkan 1 sampai 64 ruangan.');
        usort($urut, fn($a,$b)=>$b[1]<=>$a[1]);
        $pos = $awal;
        $hasil = [];
        foreach ($urut as [$nama,$n]) {
            $bit = 2;
            while ((1 << $bit) < $n+2) $bit++;
            $ukuran = 1 << $bit;
            if ($pos+$ukuran > $awal+$kapasitas)
                throw new InvalidArgumentException("Blok tidak cukup untuk $nama. Perbesar jaringan induk atau kurangi kebutuhan host.");
            $hasil[] = [$nama,$n,long2ip($pos).'/'.(32-$bit),$ukuran-2,
                long2ip($pos+1).' – '.long2ip($pos+$ukuran-2),long2ip($pos+$ukuran-1)];
            $pos += $ukuran;
        }
        return [$hasil,$awal+$kapasitas-$pos,$kapasitas];
    }

    public static function konversi(string $nilai, int $basis): array
    {
        $pola = [2=>'01',8=>'0-7',10=>'0-9',16=>'0-9A-F'];
        if (!isset($pola[$basis]) || !preg_match('/^['.$pola[$basis].']{1,32}$/iD',$nilai)
            || intval($nilai,$basis)>4294967295)
            throw new InvalidArgumentException('Periksa digit untuk basis yang dipilih. Batas nilai 0 sampai 4.294.967.295.');
        $n = intval($nilai,$basis);
        return ['Desimal'=>$n,'Biner'=>decbin($n),'Oktal'=>decoct($n),'Heksadesimal'=>strtoupper(dechex($n))];
    }

    public static function bandwidth(float $total,int $orang,float $cadangan,float $file): array
    {
        $efektif = $total*(1-$cadangan/100);
        $bagian = $efektif/$orang;
        return ['Tersedia (Mbps)'=>$efektif,'Per pengguna (Mbps)'=>$bagian,
            'Unduh per pengguna (KB/s)'=>$bagian*125,'Durasi (detik)'=>$file*8/$bagian];
    }

    public static function radio(float $km,float $ghz,float $tx,float $gt,float $gr,float $rugi): array
    {
        $loss = 92.45+20*log10($km*$ghz);
        $r = sqrt(299792458/($ghz*1e9)*$km*1000/4);
        return ['FSPL (dB)'=>$loss,'Daya terima (dBm)'=>$tx+$gt+$gr-$rugi-$loss,
            'Radius Fresnel tengah (m)'=>$r,'60% radius (m)'=>0.6*$r];
    }
}
